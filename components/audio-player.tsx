'use client';
import {useEffect,useRef,useState} from 'react';
import {Pause,Play} from 'lucide-react';
import type {Translate} from './quiz';

const playbackEvent='academy-audio-play';
const speeds=[0.8,1,1.15];
const formatTime=(time:number)=>`${Math.floor(time/60)}:${String(Math.floor(time%60)).padStart(2,'0')}`;

export function AudioPlayer({src,t,label,onProgress}:{src:string;t:Translate;label:string;onProgress?:(seconds:number)=>void}) {
  const audio=useRef<HTMLAudioElement>(null);
  const [playing,setPlaying]=useState(false);
  const [seconds,setSeconds]=useState(0);
  const [duration,setDuration]=useState(0);
  const [speed,setSpeed]=useState(1);
  const [failed,setFailed]=useState(false);

  useEffect(()=>{
    const element=audio.current;
    function stopOthers(event:Event) {
      if((event as CustomEvent<HTMLMediaElement>).detail!==audio.current)audio.current?.pause();
    }
    window.addEventListener(playbackEvent,stopOthers);
    return ()=>{window.removeEventListener(playbackEvent,stopOthers);element?.pause();};
  },[]);
  const progress=useRef(onProgress);
  useEffect(()=>{progress.current=onProgress;},[onProgress]);
  useEffect(()=>{
    if(!playing||!progress.current)return;
    let frame=0;
    function follow(){
      const element=audio.current;
      if(!element||element.paused)return;
      progress.current?.(element.currentTime);
      frame=requestAnimationFrame(follow);
    }
    frame=requestAnimationFrame(follow);
    return ()=>cancelAnimationFrame(frame);
  },[playing]);
  function synchronize(element:HTMLAudioElement) {
    setSeconds(element.currentTime);
    if(Number.isFinite(element.duration))setDuration(element.duration);
    onProgress?.(element.currentTime);
  }
  async function toggle() {
    const element=audio.current;
    if(!element) return;
    if(!element.paused){element.pause();return;}
    if(element.error)element.load();
    if('speechSynthesis' in window)window.speechSynthesis.cancel();
    element.playbackRate=speed;
    setFailed(false);
    try {await element.play();}
    catch(error) {if(!(error instanceof DOMException)||error.name!=='AbortError')setFailed(true);}
  }
  return <div className="audio-player" aria-label={label}>
    <audio ref={audio} src={src} preload="none"
      onPlay={event=>{setPlaying(true);window.dispatchEvent(new CustomEvent(playbackEvent,{detail:event.currentTarget}));}}
      onPause={()=>setPlaying(false)} onEnded={()=>{setPlaying(false);onProgress?.(NaN);}} onError={()=>{setPlaying(false);setFailed(true);}}
      onLoadedMetadata={event=>synchronize(event.currentTarget)} onTimeUpdate={event=>synchronize(event.currentTarget)}/>
    <div className="audio-player-row">
      <button type="button" className="audio-toggle" aria-label={playing?t('إيقاف مؤقت','Pause audio'):label} onClick={toggle}>{playing?<Pause size={19}/>:<Play size={19}/>}</button>
      <div className="audio-timeline">
        <strong>{label}</strong>
        <input type="range" aria-label={t('موضع التشغيل','Playback position')} aria-valuetext={formatTime(seconds)}
          disabled={!duration} min="0" max={duration||1} step="0.1" value={Math.min(seconds,duration)} dir="ltr" onChange={event=>{
            if(!audio.current)return;
            audio.current.currentTime=Number(event.target.value);
            synchronize(audio.current);
          }}/>
      </div>
      <select className="speed-select" aria-label={t('سرعة الصوت','Playback speed')} value={speed} dir="ltr" onChange={event=>{
        const value=Number(event.target.value);setSpeed(value);
        if(audio.current)audio.current.playbackRate=value;
      }}>{speeds.map(value=><option key={value} value={value}>{value}×</option>)}</select>
    </div>
    {failed&&<p role="status" className="muted small">{t('تعذّر تشغيل الصوت. اضغط تشغيل للمحاولة مجددًا.','Audio could not play. Press play to retry.')}</p>}
  </div>;
}

export function pauseAcademyAudio() {
  window.dispatchEvent(new CustomEvent(playbackEvent));
}
