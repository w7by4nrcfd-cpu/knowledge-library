"""Generate the hosted MP3 tracks from an installed Piper ONNX voice."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
import json
from pathlib import Path
import subprocess
import threading
import wave

from piper import PiperVoice, SynthesisConfig

parser = argparse.ArgumentParser()
parser.add_argument("voice", help="Path to a Piper voice ONNX file and its adjacent .onnx.json")
parser.add_argument("--workers", type=int, default=2)
parser.add_argument("--accent", choices=["us", "gb"], default="us")
parser.add_argument("--speaker", type=int)
parser.add_argument("--only", help="Generate tracks whose paths contain this text")
args = parser.parse_args()
jobs = json.loads(subprocess.check_output(["node", "--import", "tsx", "scripts/narration-input.ts"]))
if args.only:
    jobs = [job for job in jobs if args.only in job["file"]]
    if not jobs:
        parser.error("no matching narration tracks")
thread_state = threading.local()
if args.accent == "gb":
    jobs = [{**job, "file": job["file"].replace("audio/", "audio/gb/", 1)} for job in jobs]


def generate(job):
    if not hasattr(thread_state, "voice"):
        thread_state.voice = PiperVoice.load(args.voice)
    voice = thread_state.voice
    sample_rate = voice.config.sample_rate
    pause = bytes(round(sample_rate * 0.15) * 2)
    wav_data = BytesIO()
    timings = []
    frames = 0
    with wave.open(wav_data, "wb") as track:
        track.setparams((1, 2, sample_rate, 0, "NONE", "not compressed"))
        for line in job["lines"]:
            timings.append(round(frames / sample_rate, 3))
            chunks = voice.synthesize(line, syn_config=SynthesisConfig(length_scale=job["pace"], speaker_id=args.speaker))
            audio = b"".join(chunk.audio_int16_bytes for chunk in chunks)
            if not audio:
                raise RuntimeError(f"No speech for {job['file']}: {line}")
            track.writeframes(audio)
            track.writeframes(pause)
            frames += (len(audio) + len(pause)) // 2
    path = Path("public", job["file"])
    path.parent.mkdir(parents=True, exist_ok=True)
    tempfile = path.with_suffix(".tmp.mp3")
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "wav", "-i", "pipe:0", "-af",
         "loudnorm=I=-17:LRA=7:TP=-2", "-threads", "1", "-ac", "1", "-b:a", "40k",
         "-ar", "24000", str(tempfile)],
        check=True, input=wav_data.getvalue())
    tempfile.replace(path)
    print(job["file"], round(frames / sample_rate, 1), "seconds", flush=True)
    return job["file"], timings


with ThreadPoolExecutor(max_workers=args.workers) as executor:
    cues = {path: timings for path, timings in executor.map(generate, jobs) if "/stories/" in path}
cue_file = Path("content/narration-cues-gb.json" if args.accent == "gb" else "content/narration-cues.json")
if args.only and cue_file.exists():
    cues = {**json.loads(cue_file.read_text()), **cues}
cue_file.write_text(json.dumps(cues, indent=2) + "\n")
