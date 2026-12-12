"""Align the published MP3s with their exact transcripts using Wav2Vec2 CTC."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import re
import subprocess

from num2words import num2words
import numpy as np
import onnxruntime as ort


ROOT = Path(__file__).resolve().parents[1]
RATE = 16_000
HOP = 320
WINDOW = 480
CONTEXT = 48
WORD = re.compile(r"[A-Za-z]+(?:[’‘'\u2011-][A-Za-z]+)*|[0-9]+(?:[.,][0-9]+)*")


def spoken_word(word):
    if word[0].isdigit():
        value = word.replace(',', '')
        if '.' in value:
            integer, fraction = value.split('.', 1)
            value = num2words(int(integer))+' point '+' '.join(num2words(int(digit)) for digit in fraction)
        else:
            number = int(value)
            value = num2words(number, to='year' if 1500 <= number <= 2099 else 'cardinal')
        return re.sub('[^A-Z]', '', value.upper())
    return re.sub("[^A-Z']", '', word.upper().replace('’', "'").replace('‘', "'"))


def recognize(session, path):
    raw = subprocess.check_output(['ffmpeg','-v','error','-i',str(path),'-ac','1','-ar',str(RATE),'-f','f32le','pipe:1'])
    signal = np.frombuffer(raw, dtype=np.float32)
    outputs = []
    total = max(1, (len(signal) - 400) // HOP + 1)
    for frame in range(0, total, WINDOW):
        left = max(0, frame-CONTEXT)
        end = min(total, frame+WINDOW)
        right = min(len(signal), (end+CONTEXT)*HOP+400)
        window = signal[left*HOP:right]
        wave = (window-window.mean()) / max(float(window.std()), .001)
        inputs = {session.get_inputs()[0].name:wave[None, :]}
        if len(session.get_inputs()) > 1:
            inputs['attention_mask'] = np.ones((1, len(wave)), dtype=np.int64)
        logits = session.run(None, inputs)[0][0, frame-left:end-left]
        shifted = logits - logits.max(axis=1, keepdims=True)
        outputs.append(shifted-np.log(np.exp(shifted).sum(axis=1, keepdims=True)))
    return np.concatenate(outputs), round(len(signal)/RATE*1000)


def ctc_path(log_probs, tokens):
    count = 2*len(tokens)+1
    labels = np.zeros(count, dtype=np.int32)
    labels[1::2] = tokens
    can_skip = np.zeros(count, dtype=bool)
    can_skip[2:] = (labels[2:] != 0) & (labels[2:] != labels[:-2])
    score = np.full(count, -np.inf, dtype=np.float32)
    score[0] = 0
    previous = np.empty(count, dtype=np.float32)
    jumps = np.zeros((len(log_probs), count), dtype=np.uint8)
    for n, frame in enumerate(log_probs):
        previous[0] = -np.inf
        previous[1:] = score[:-1]
        move = previous > score
        best = np.maximum(score, previous)
        previous[:2] = -np.inf
        previous[2:] = score[:-2]
        skip = (previous > best) & can_skip
        score = np.where(skip, previous, best) + frame[labels]
        jumps[n] = np.where(skip, 2, move)
    state = count-1 if score[-1] > score[-2] else count-2
    if not np.isfinite(score[state]):
        raise ValueError('Speech track is too short for the supplied transcript')
    frames = np.zeros(len(log_probs), dtype=np.int32)
    for n in range(len(log_probs)-1,-1,-1):
        frames[n] = state
        state -= int(jumps[n,state])
    return frames


def word_cues(session, vocabulary, path, sentences):
    tokens = []
    offsets = []
    for sentence in sentences:
        for match in WORD.finditer(sentence):
            spoken = spoken_word(match[0]); start = len(tokens)
            tokens.extend(vocabulary[letter] for letter in spoken)
            offsets.append((start, len(tokens)))
            tokens.append(vocabulary['|'])
    tokens.pop()
    log_probs, length = recognize(session, path)
    path_frames = ctc_path(log_probs, tokens)
    state_changes = np.r_[0, np.flatnonzero(np.diff(path_frames))+1, len(path_frames)]
    starts = {}; ends = {}; confidence = {}
    for a,b in zip(state_changes[:-1],state_changes[1:]):
        state=path_frames[a]
        if state % 2:
            token = state//2
            starts[token] = int(a)
            ends[token] = int(b)
            confidence[token] = float(log_probs[a:b, tokens[token]].max())
    result = []
    for i,(start,end) in enumerate(offsets):
        if start==end:
            continue
        first = starts[start]*20+12
        last = min(length, ends[end-1]*20+58)
        if i+1 < len(offsets):
            last = min(last, starts[offsets[i+1][0]]*20+12)
        quality = sum(confidence[j] for j in range(start,end)) / (end-start)
        if last>first and quality>=-5:
            result.append([first,last,i])
    return result, len(offsets)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('model', type=Path)
    parser.add_argument('paragraphs', type=Path)
    parser.add_argument('legacy', type=Path)
    parser.add_argument('--workers', type=int, default=5)
    parser.add_argument('--only')
    parser.add_argument('--legacy-only', action='store_true')
    args = parser.parse_args()
    vocabulary = json.loads((args.model/'vocab.json').read_text())
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 1
    opts.inter_op_num_threads = 1
    opts.add_session_config_entry('session.intra_op.allow_spinning','0')
    opts.enable_cpu_mem_arena = False
    opts.enable_mem_pattern = False
    session = ort.InferenceSession(str(args.model/'model.onnx'), sess_options=opts, providers=['CPUExecutionProvider'])
    base = ROOT/'public'
    dest = base/'knowledge'/'timing'; dest.mkdir(parents=True, exist_ok=True)
    jobs=[]
    new = json.loads(args.paragraphs.read_text())
    if not args.legacy_only:
        for uid,chapters in new.items():
            for i, chapter in enumerate(chapters,1):
                for accent in ('us','gb'):
                    key=f'{uid}-c{i}-{accent}'
                    jobs.append((key,base/'knowledge'/'audio'/f'{key}.mp3',[line for group in chapter for line in group]))
    for story in json.loads(args.legacy.read_text()):
        text=story['sentences']
        for i,chapter in enumerate(story.get('chapters') or [{'start':0,'end':len(text)}],1):
            for accent, folder in [('us','audio/stories'),('gb','audio/gb/stories')]:
                key=f"{story['id']}-{i}-{accent}"
                track=base/f"{folder}/{story['id']}-{i}.mp3"
                if track.exists():jobs.append((key,track,text[chapter['start']:chapter['end']]))

    def run(job):
        key, track, sentences = job
        output = dest/f'{key}.json'
        if output.exists() or (args.only and not key.startswith(args.only)):
            return
        words, count = word_cues(session, vocabulary, track, sentences)
        if len(words) < .90*count:
            raise ValueError(f'{key}: only {len(words)} of {count} words have reliable timing')
        output.write_text(json.dumps({'tokenCount':count,'cues':words},separators=(',',':'))+'\n')
        print(key,len(words),count,flush=True)

    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        list(pool.map(run,jobs))


if __name__ == '__main__':
    main()
