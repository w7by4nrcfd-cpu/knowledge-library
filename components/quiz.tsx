'use client';
import {useState} from 'react';
import {Check, X} from 'lucide-react';
import {unitById} from '../content/curriculum';
import {storyById} from '../content/stories';
import type {Question, Unit} from '../content/types';
import type {NewEntry} from '../lib/learning';
import {skillText} from './dashboard';
import {AccentAudio} from './accent-audio';

export type Translate=(ar:string,en:string)=>string;
export const audioSource=(unit:Unit)=>'/audio/'+unit.id+'.mp3';
export function PlayAudio({unit,t,transcript=true}:{unit:Unit;t:Translate;transcript?:boolean}) {
  return <div className="audio-box">
    <AccentAudio key={unit.id} track={audioSource(unit).slice(1)} t={t} label={t('استمع للمقطع','Listen to the passage')}/>
    {transcript&&<details><summary>{t('عرض النص الصوتي','Show transcript')}</summary><p dir="ltr" lang="en">{unit.listening}</p></details>}
  </div>;
}

export function Context({question,t,exam=false}:{question:Question;t:Translate;exam?:boolean}) {
  const unit=question.source&&unitById[question.source];
  if(!unit) {
    const story=question.source&&storyById[question.source];
    return story?<details className="passage" dir="ltr" lang="en"><summary>{story.title}</summary>
      <p>{story.sentences.map(sentence=>sentence.english).join(' ')}</p></details>:null;
  }
  if(question.skill==='reading') return <div className="passage" dir="ltr" lang="en"><strong>{unit.title}</strong><p>{unit.reading}</p></div>;
  if(question.skill==='listening') return <PlayAudio unit={unit} t={t} transcript={!exam}/>;
  return null;
}

export function Options({question,selected,onSelect,reveal=false,t}:{question:Question;selected:number;onSelect:(pick:number)=>void;reveal?:boolean;t:Translate}) {
  return <div className="options" role="group" aria-label={t('اختيارات الإجابة','Answer options')}>
    {question.options.map((option,i)=><button key={option} type="button" disabled={reveal}
      aria-pressed={selected===i} onClick={()=>onSelect(i)}
      className={'option '+(reveal&&i===question.answer?'correct':reveal&&selected===i?'wrong':selected===i?'selected':'')}>
      <span className="option-letter">{String.fromCharCode(65+i)}</span>
      <span dir="auto">{option}</span>{reveal&&i===question.answer&&<Check size={18}/>}
      {reveal&&i===selected&&i!==question.answer&&<X size={18}/>}
    </button>)}
  </div>;
}

export function Quiz({items,t,add,onFinish,onExit,showContext=true,onAnswer}:{items:Question[];t:Translate;add:(entry:NewEntry)=>void;onFinish?:(score:number)=>void;onExit:()=>void;showContext?:boolean;onAnswer?:(question:Question,pick:number)=>void}) {
  const [position,setPosition]=useState(0);
  const [picks,setPicks]=useState<number[]>([]);
  const [selected,setSelected]=useState(-1);
  const [sent,setSent]=useState(false);
  const [done,setDone]=useState(false);
  const question=items[position];
  const correct=picks.filter((pick,index)=>items[index].answer===pick).length;
  if(!question) return <div className="panel empty"><Check/><h2>{t('لا توجد أسئلة مستحقة الآن','You are caught up')}</h2><button className="btn secondary" onClick={onExit}>{t('رجوع','Back')}</button></div>;
  if(done) return <section className="panel summary-card"><span className="icon-bubble"><Check/></span>
    <h2>{t('انتهى التدريب','Practice complete')}</h2><div className="result-number" dir="ltr">{correct} / {items.length}</div>
    <p className="muted">{t('حُفظت محاولاتك، ويمكنك معاودة التدريب في قسم المراجعة.','Your attempts were saved. Return to Review for spaced practice.')}</p>
    <button className="btn primary" onClick={onExit}>{t('متابعة','Continue')}</button>
  </section>;
  return <section className="panel quiz-panel">
    <div className="spread"><span className="tag">{t(...skillText[question.skill])}</span>
      <button className="icon-btn" aria-label={t('إغلاق التدريب','Close practice')} onClick={onExit}><X size={20}/></button></div>
    <div className="quiz-progress" role="progressbar" aria-label={t('تقدم التدريب','Practice progress')} aria-valuenow={position+1} aria-valuemin={0} aria-valuemax={items.length}>
      <span style={{width:(position+1)*100/items.length+'%'}}/></div>
    <p className="muted small">{t('سؤال','Question')} {position+1} / {items.length}</p>
    {showContext&&<Context question={question} t={t}/>}
    <h2 dir="ltr" lang="en" className="english-question">{question.prompt}</h2>
    <Options question={question} selected={selected} reveal={sent} onSelect={setSelected} t={t}/>
    {sent&&<div role="status" className={'feedback '+(selected===question.answer?'positive':'negative')}>
      <strong>{selected===question.answer?t('إجابة صحيحة','Correct answer'):t('راجع التفسير','Review the explanation')}</strong><p dir="rtl" lang="ar">{question.why}</p></div>}
    <div className="spread quiz-footer">
      {sent?<button className="btn primary" onClick={()=>{
        if(position===items.length-1) {setDone(true);onFinish?.(correct/items.length);return;}
        setPosition(position+1);setSelected(-1);setSent(false);
      }}>{position===items.length-1?t('عرض النتيجة','See result'):t('السؤال التالي','Next question')}</button>
      :<button className="btn primary" disabled={selected<0} onClick={()=>{
        if(selected<0||sent) return;
        if(onAnswer)onAnswer(question,selected);else add({kind:'answer',q:question.id,pick:selected});setPicks([...picks,selected]);setSent(true);
      }}>{t('تحقق من الإجابة','Check answer')}</button>}
    </div>
  </section>;
}
