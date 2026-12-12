'use client';
import {useEffect,useRef,useState} from 'react';
import {Check, Mic, MicOff, Play, Save, SquarePen, Volume2} from 'lucide-react';
import type {Unit} from '../content/types';
import type {NewEntry} from '../lib/learning';
import {countWords,reviewWriting} from '../lib/writing';
import type {Translate} from './quiz';
import {pauseAcademyAudio} from './audio-player';

type RecognitionEvent={resultIndex:number;results:{length:number;[index:number]:{isFinal:boolean;[index:number]:{transcript:string}}}};
type SpeechRecognition = {
  lang:string;continuous:boolean;interimResults:boolean;
  onresult:((e:RecognitionEvent)=>void)|null;
  onend:(()=>void)|null;
  onerror:((e:{error:string})=>void)|null;
  start:()=>void;stop:()=>void;abort:()=>void;
};
type SpeechWindow=Window & {
  SpeechRecognition?:new()=>SpeechRecognition;
  webkitSpeechRecognition?:new()=>SpeechRecognition;
};
const unavailableMessage=['المتصفح لا يدعم تحويل الكلام إلى نص هنا. يمكنك التحدث بصوت عالٍ ثم كتابة ما قلته.','Speech transcription is unavailable here. Speak aloud and type what you said.'] as const;

export function say(text:string,rate=.92) {
  if(!('speechSynthesis' in window)) return false;
  pauseAcademyAudio();
  window.speechSynthesis.cancel();
  const utterance=new SpeechSynthesisUtterance(text);
  const english=window.speechSynthesis.getVoices().filter(voice=>voice.lang.toLowerCase().startsWith('en'));
  const preferred=english.find(voice=>/natural|premium|enhanced/i.test(voice.name)&&voice.localService)
    ??english.find(voice=>/^en-us$/i.test(voice.lang)&&voice.localService)
    ??english.find(voice=>voice.localService);
  if(preferred)utterance.voice=preferred;
  utterance.lang=preferred?.lang??'en-US';
  utterance.rate=rate;
  window.speechSynthesis.speak(utterance);
  return true;
}

export function Voice({t,onText}:{t:Translate;onText:(text:string)=>void}) {
  const mic=useRef<SpeechRecognition|null>(null);
  const onTextRef=useRef(onText);
  useEffect(()=>{onTextRef.current=onText;},[onText]);
  const [supported,setSupported]=useState(false);
  const [running,setRunning]=useState(false);
  const [status,setStatus]=useState('');
  useEffect(()=>{
    const w=window as SpeechWindow;
    setSupported(!!(w.SpeechRecognition||w.webkitSpeechRecognition));
    return ()=>{const previous=mic.current;if(previous){previous.onend=null;previous.onerror=null;previous.onresult=null;previous.abort();}};
  },[]);
  function listen() {
    if(running) {mic.current?.stop();return;}
    const w=window as SpeechWindow;
    const Constructor=w.SpeechRecognition||w.webkitSpeechRecognition;
    if(!Constructor) {setStatus(t(...unavailableMessage));return;}
    const recognizer=new Constructor();
    mic.current=recognizer;
    recognizer.lang='en-US';
    recognizer.continuous=true;
    recognizer.interimResults=false;
    recognizer.onresult=event=>{
      const words=[];
      for(let i=event.resultIndex;i<event.results.length;i++) if(event.results[i].isFinal) words.push(event.results[i][0].transcript);
      if(words.length) {onTextRef.current(words.join(' '));setStatus(t('أُضيف الكلام إلى النص.','Speech added to the transcript.'));}
    };
    recognizer.onerror=event=>{
      setRunning(false);
      if(event.error==='aborted') return;
      setStatus(event.error==='not-allowed'||event.error==='service-not-allowed'
        ?t('لم يسمح المتصفح باستخدام الميكروفون. اكتب النص أو فعّل الإذن من إعدادات الموقع.','Microphone access was blocked. Type your response or enable microphone access in site settings.')
        :t('لم يكتمل التعرّف على الكلام. يمكنك إعادة المحاولة أو كتابة النص.','Transcription could not finish. Try again or type your response.'));
    };
    recognizer.onend=()=>setRunning(false);
    try {recognizer.start();setRunning(true);setStatus('');}
    catch {setRunning(false);setStatus(t('تعذّر بدء الميكروفون.','Could not start the microphone.'));}
  }
  return <div className="voice-controls">
    {supported&&<button className={'btn '+(running?'danger':'secondary')} onClick={listen} type="button">
      {running?<MicOff size={18}/>:<Mic size={18}/>}
      {running?t('إيقاف الميكروفون','Stop microphone'):t('بدء تحويل الكلام إلى نص','Start transcription')}</button>}
    {running&&<span role="status">{t('يستمع الآن…','Listening…')}</span>}
    <p className="muted small" role="status">{status||(supported
      ?t('قد يرسل المتصفح الصوت إلى خدمة التعرّف التابعة له. يظهر النص الذي تعرف عليه، ويمكنك تعديله.','Your browser may send speech to its recognition service. You can edit the resulting transcript.')
      :t(...unavailableMessage))}</p>
  </div>;
}

const checks={
  writing:[
    ['أجبت عن كل أجزاء المهمة','I covered all parts of the prompt'],
    ['ربطت الأفكار وقدمت سببًا أو مثالًا','I linked my ideas and gave a reason or example'],
    ['راجعت القواعد والترقيم وملاءمة الأسلوب','I checked grammar, punctuation and register'],
  ],
  speaking:[
    ['أجبت عن السؤال وقدمت تفصيلًا واضحًا','I answered the prompt and added a clear detail'],
    ['تكلمت بجمل مترابطة وأعدت صياغة ما صعب عليّ','I spoke in connected sentences and rephrased where needed'],
    ['أعدت المقارنة مع نموذج أو ملاحظاتي','I compared my response with a model or my notes'],
  ],
} as const;
export function Checklist({kind,values,onChange,t}:{kind:'writing'|'speaking';values:boolean[];onChange:(values:boolean[])=>void;t:Translate}) {
  return <div className="checklist">
    <strong>{t('مراجعة ذاتية','Self-review')}</strong>
    {checks[kind].map(([ar,en],i)=><label key={en}><input type="checkbox" checked={!!values[i]} onChange={e=>onChange(checks[kind].map((_,j)=>i===j?e.target.checked:!!values[j]))}/>{t(ar,en)}</label>)}
  </div>;
}

const followUps={
  B1:['What happened first, and what did you do next?','What would you say if the other person did not understand your first answer?'],
  B2:['Which part of your proposal would the other person be most likely to question?','Offer a different option and explain when you would choose it.'],
  C1:['A listener challenges the main assumption behind your response. Acknowledge the concern and qualify your position.','Summarise the point of agreement, the remaining uncertainty and what evidence could resolve it.'],
} as const;

export function Productive({unit,kind,initial,t,add}:{unit:Unit;kind:'writing'|'speaking';initial:string;t:Translate;add:(entry:NewEntry)=>void}) {
  const [text,setText]=useState(initial);
  const [review,setReview]=useState(false);
  const [saved,setSaved]=useState(false);
  const [values,setValues]=useState<boolean[]>([]);
  const [spoken,setSpoken]=useState('');
  const [turn,setTurn]=useState(0);
  const prompts=[unit.speaking,...followUps[unit.level]];
  useEffect(()=>()=>{if('speechSynthesis' in window)window.speechSynthesis.cancel();},[]);
  const words=countWords(text);
  const focus=unit.level==='B1'?'60–100':unit.level==='B2'?'100–160':'160–220';
  const tips=review?reviewWriting(text):[];
  const update=(next:string)=>{setText(next.slice(0,6000));setSaved(false);setReview(false);};
  return <section className="panel skill-detail">
    <span className="tag">{t(unit.titleAr,unit.title)}</span>
    <h2>{kind==='writing'?t('مهمة الكتابة','Writing task'):t('سيناريو المحادثة','Speaking scenario')}</h2>
    <p className="passage" dir="ltr" lang="en">{kind==='writing'?unit.writing:prompts[turn]}</p>
    <p className="muted">{kind==='writing'?t(`الطول المقترح ${focus} كلمة.`,`Suggested length ${focus} words.`):
      t('أجب بصوت عالٍ في كل جولة. يمكنك كتابة ردودك أو تفريغها في الحقل نفسه.','Answer aloud in each turn. You can type or transcribe your responses in the same field.')}</p>
    {kind==='speaking'&&<>
      <div className="spread"><span className="tag">{t('جولة المحادثة','Conversation turn')} {turn+1}/{prompts.length}</span>
        <div className="button-row"><button className="btn secondary" disabled={turn===0} onClick={()=>setTurn(n=>n-1)}>{t('السابق','Previous')}</button>
          <button className="btn secondary" disabled={turn===prompts.length-1} onClick={()=>setTurn(n=>n+1)}>{t('سؤال متابعة','Follow-up')}</button></div></div>
      <div className="button-row"><button className="btn secondary" onClick={()=>setSpoken(say(prompts[turn])?t('يجري تشغيل المهمة','Playing prompt'):t('الصوت الاصطناعي غير متاح','Speech playback unavailable'))}><Volume2 size={18}/>{t('اقرأ المهمة بصوت','Play the prompt')}</button>
      <span role="status" className="muted small">{spoken}</span></div>
      <details className="model"><summary>{t('تدريب نطق جملة من الدرس','Practise a sentence from the lesson')}</summary>
        <p dir="ltr" lang="en">{unit.example}</p>
        <button className="btn secondary" onClick={()=>setSpoken(say(unit.example)?t('يجري تشغيل الجملة','Playing sentence'):t('الصوت الاصطناعي غير متاح','Speech playback unavailable'))}><Volume2 size={16}/>{t('استمع وكرّر','Listen and repeat')}</button></details>
      <Voice t={t} onText={value=>update((text+' '+value).trimStart())}/>
    </>}
    <label className="input-label" htmlFor="response-text">{kind==='writing'?t('مسودتك بالإنجليزية','Your English draft'):t('نص إجابتك','Your transcript')}</label>
    <textarea id="response-text" value={text} maxLength={6000} onChange={e=>update(e.target.value)} dir="ltr" lang="en" rows={8} placeholder={kind==='writing'?'Write your response…':'Type or transcribe your response…'}/>
    <div className="spread"><span className="muted small">{words} {t('كلمة','words')}</span><span className="sync-caption" role="status">{saved&&t('تم الحفظ','Saved')}</span></div>
    <div className="button-row">
      {kind==='writing'&&<button className="btn secondary" disabled={!words} onClick={()=>setReview(true)}><SquarePen size={18}/>{t('افحص القواعد الشائعة','Check common patterns')}</button>}
      <button className="btn primary" disabled={!words||saved} onClick={()=>{add({kind,unit:unit.id,text:text.trim()});setSaved(true);}}><Save size={18}/>{t('حفظ الإجابة','Save response')}</button>
    </div>
    {review&&<div className="feedback" role="status">
      <strong>{t('ملاحظات آلية بقواعد محددة','Rule-based writing notes')}</strong>
      {tips.length?<ul>{tips.map((tip,i)=><li key={i}><bdi lang="en">{tip.match}</bdi> · {tip.hint} {tip.replacement&&<bdi lang="en">({tip.replacement})</bdi>}</li>)}</ul>:
        <p>{t('لم ترصد القواعد المحددة نمطًا شائعًا. راجع الأفكار وترابطها باستخدام القائمة أدناه.','The available rules flagged no common pattern. Use the checklist to review content and coherence.')}</p>}
    </div>}
    <Checklist kind={kind} values={values} onChange={setValues} t={t}/>
    <details className="model"><summary>{t('عرض إجابة نموذجية','Reveal model response')}</summary>
      <p dir="ltr" lang="en">{unit.model}</p>
      {kind==='speaking'&&<button className="btn secondary" onClick={()=>setSpoken(say(unit.model)?t('يجري تشغيل النموذج','Playing model'):t('الصوت الاصطناعي غير متاح','Speech playback unavailable'))}><Play size={16}/>{t('استمع للنموذج','Play the model')}</button>}</details>
  </section>;
}
