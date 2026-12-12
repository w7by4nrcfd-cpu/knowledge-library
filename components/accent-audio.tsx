'use client';
import {useState} from 'react';
import {AudioPlayer} from './audio-player';
import type {Translate} from './quiz';

export type Accent='us'|'gb';
export const accentTrack=(path:string,accent:Accent)=>accent==='gb'?path.replace(/^audio\//,'audio/gb/'):path;

export function AccentAudio({track,t,label,onProgress}:{track:string;t:Translate;label:string;onProgress?:(seconds:number,track:string)=>void}) {
  const [accent,setAccent]=useState<Accent>('us');
  const current=accentTrack(track,accent);
  return <div className="accent-audio">
    <label className="audio-accent"><span>{t('اللهجة','Accent')}</span>
      <select className="simple-select" value={accent} onChange={event=>{
        const next=event.target.value as Accent;
        setAccent(next);onProgress?.(0,accentTrack(track,next));
      }}>
        <option value="us">{t('أمريكية','American')}</option>
        <option value="gb">{t('بريطانية','British')}</option>
      </select>
    </label>
    <AudioPlayer key={current} src={'/'+current} label={label} t={t} onProgress={onProgress?seconds=>onProgress(seconds,current):undefined}/>
  </div>;
}
