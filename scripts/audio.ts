import {mkdtempSync,writeFileSync,rmSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {units} from '../content/units';
const temp=mkdtempSync(join(tmpdir(),'academy-audio-'));
mkdirSync('public/audio',{recursive:true});
const voices=['slt','awb','rms'];
try {
  units.forEach((unit,index)=>{
    const path=join(temp,unit.id+'.txt');
    writeFileSync(path,unit.listening.replace(/[’‘]/g,"'").replace(/—/g,', ').replace(/([.!?]) ([A-Z][a-z]+): /g,'$1   $2 says, ').replace(/^([A-Z][a-z]+): /,'$1 says, '));
    const tempo=unit.level==='B1'?0.9:unit.level==='B2'?0.97:1.03;
    execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','lavfi','-i',`flite=textfile=${path}:voice=${voices[index%voices.length]}`,'-af',`atempo=${tempo},loudnorm=I=-17:LRA=7:TP=-2`,'-b:a','48k','-ar','24000',`public/audio/${unit.id}.mp3`]);
  });
} finally { rmSync(temp,{recursive:true,force:true}); }
