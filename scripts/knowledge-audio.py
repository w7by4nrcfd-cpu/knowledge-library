"""Render original Knowledge Library English prose with the existing Piper voice models."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
from functools import lru_cache
import json
from pathlib import Path
import re
import subprocess
import wave
import onnxruntime as ort
from piper_tts import PiperVoice, SynthesisConfig
from piper_tts.config import PiperConfig

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('batches',type=Path,nargs='+')
parser.add_argument('--voices',type=Path,required=True)
parser.add_argument('--workers',type=int,default=4)
args=parser.parse_args()
dest=Path(__file__).resolve().parents[1]/'public'/'knowledge'/'audio'
dest.mkdir(parents=True,exist_ok=True)
voices=(('us',args.voices/'narrator.onnx',None),('gb',args.voices/'vctk.onnx',
         json.loads((args.voices/'vctk.onnx.json').read_text())['speaker_id_map']['p225']))
split_sentences=re.compile(r"(?<=[.!?])\s+")

def jobs():
    for source in (source for batch in args.batches for source in sorted(batch.glob('*.json'))):
        entry=json.loads(source.read_text())
        chapters=entry['chapters']
        for i,chapter in enumerate(chapters):
            for accent,model,speaker in voices:
                yield entry['id'],accent,model,speaker,f'-c{i+1}',chapter['paragraphs']

@lru_cache(maxsize=2)
def load_voice(model):
    options=ort.SessionOptions()
    options.intra_op_num_threads=1
    options.inter_op_num_threads=1
    options.add_session_config_entry('session.intra_op.allow_spinning','0')
    options.add_session_config_entry('session.inter_op.allow_spinning','0')
    config=PiperConfig.from_dict(json.loads(Path(str(model)+'.json').read_text()))
    session=ort.InferenceSession(str(model),sess_options=options,providers=['CPUExecutionProvider'])
    return PiperVoice(config=config,session=session)

def generate(job):
    uid,accent,model,speaker,chapter,paragraphs=job
    path=dest/f'{uid}{chapter}-{accent}.mp3'
    if path.exists() and path.stat().st_size>15000:return
    voice=load_voice(model)
    cfg=SynthesisConfig(length_scale=1.04,speaker_id=speaker)
    memory=BytesIO()
    with wave.open(memory,'wb') as out:
        rate=voice.config.sample_rate
        out.setparams((1,2,rate,0,'NONE','not compressed'))
        pause=b'\0'*int(.16*rate)*2
        for paragraph in paragraphs:
            for line in split_sentences.split(paragraph):
                if not line.strip():continue
                for part in voice.synthesize(line,syn_config=cfg):out.writeframes(part.audio_int16_bytes)
                out.writeframes(pause)
            out.writeframes(pause)
    temporary=path.with_suffix('.tmp.mp3')
    subprocess.run(['ffmpeg','-v','error','-y','-f','wav','-i','pipe:0','-af','loudnorm=I=-17:LRA=7:TP=-2',
                    '-threads','1','-ac','1','-b:a','28k','-ar','22050',str(temporary)],input=memory.getvalue(),check=True)
    temporary.replace(path)
    print(path.name,flush=True)

pending=[job for job in jobs() if not (dest/f'{job[0]}{job[4]}-{job[1]}.mp3').exists()]
if pending:
    for _,model,_ in voices:
        load_voice(model)
    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        list(pool.map(generate,pending))
