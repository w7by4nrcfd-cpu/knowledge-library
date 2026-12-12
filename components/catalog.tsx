'use client';
import {useMemo,useState} from 'react';
import {BookOpen,Check,ChevronLeft,ChevronRight,Layers3,RotateCw,Search,Volume2} from 'lucide-react';
import {lessons,practiceQuestions as questions,units,vocabulary,type Word} from '../content/curriculum';
import {levels,type Level,type Question,type Unit} from '../content/types';
import {dueWords,type NewEntry,type Progress} from '../lib/learning';
import {PlayAudio,type Translate} from './quiz';
import {Productive,say} from './productive';

export function Catalog({section,level,t,progress,open}:{section:string;level:Level;t:Translate;progress:Progress;open:(id:string)=>void}) {
  const [count,setCount]=useState(8);
  const collection=section==='grammar'?lessons.map(lesson=>{
    const unit=units.find(item=>item.id===lesson.unit)!;
    return {id:lesson.id,level:lesson.level,title:lesson.title,detail:t(unit.titleAr,unit.title),done:progress.completed.has(lesson.id)};
  }):units.map(unit=>({
    id:unit.id,level:unit.level,title:unit.title,detail:t(unit.titleAr,unit.grammar),
    done:section==='writing'||section==='speaking'?!!progress.drafts[section+unit.id]:
      questions.filter(item=>item.source===unit.id&&item.skill===section).every(item=>(progress.stats[item.id]?.run??0)>0),
  }));
  collection.sort((a,b)=>Number(b.level===level)-Number(a.level===level));
  return <>
    <div className="catalog-list">{collection.slice(0,count).map(item=><button key={item.id} className="panel lesson-tile" onClick={()=>open(item.id)}>
      <span><strong dir="auto" lang="en">{item.title}</strong><small className="muted">{item.detail}</small></span>
      {item.done?<Check size={20} aria-label={t('أُنجز','Completed')}/>:<ChevronLeft className="tile-arrow" size={19} aria-hidden="true"/>}
    </button>)}</div>
    {count<collection.length&&<button type="button" className="btn secondary load-more" onClick={()=>setCount(size=>size+8)}>{t('عرض المزيد','Show more')}</button>}
  </>;
}

export function Lesson({unit,kind,done,t,onQuiz}:{unit:Unit;kind:'grammar'|'communication'|'reading'|'listening';done:boolean;t:Translate;onQuiz:(items:Question[])=>void}) {
  const selected=questions.filter(q=>q.source===unit.id&&(kind==='communication'?(q.skill==='reading'||q.skill==='listening'):q.skill===kind));
  const guide=unit.level==='B1'?t('اقرأ وحدد ما حدث، ثم اشرح السبب بكلمات بسيطة.','Read for what happened and explain why in simple terms.'):
    unit.level==='B2'?t('ميز بين الدليل والاستنتاج. استمع لترى إن كان المتحدث يعرض وجهة النظر نفسها.','Separate evidence from inference. Listen for whether the speaker takes the same position.'):
    t('لخّص الادعاء وحدوده وأعد صياغة الخلاصة بأسلوب يناسب القارئ.','Summarise the claim and its limits. Rephrase the conclusion for the intended audience.');
  return <section className="panel skill-detail">
    <div className="spread"><span className="tag">{t(unit.titleAr,unit.title)}</span>{done&&<span className="tag success"><Check size={16}/>{t('مكتمل','Completed')}</span>}</div>
    <h2 dir="ltr" lang="en">{kind==='grammar'?unit.grammar:unit.title}</h2>
    {kind==='grammar'?<>
      <p>{t(unit.ruleAr,unit.rule)}</p>
      {unit.level!=='B1'&&<p className="english-note" dir="ltr" lang="en">{unit.rule}</p>}
      <blockquote className="passage" dir="ltr" lang="en">{unit.example}</blockquote>
    </>:<>
      {kind==='communication'&&<p>{guide}</p>}
      {kind!=='listening'&&<div className="passage" dir="ltr" lang="en"><p>{unit.reading}</p></div>}
      {kind!=='reading'&&<PlayAudio unit={unit} t={t}/>}
    </>}
    <div className="button-row"><button className="btn primary" onClick={()=>onQuiz(selected)}>{t('ابدأ التطبيق','Start practice')}</button>
      <span className="muted small">{selected.length} {t('أسئلة','questions')}</span></div>
  </section>;
}

export function Cards({level,progress,mode,t,add,onPractice}:{level:Level;progress:Progress;mode:'all'|'due';t:Translate;
  add:(x:NewEntry)=>void;onPractice:()=>void}) {
  const [query,setQuery]=useState('');
  const [revealed,setRevealed]=useState(false);
  const [position,setPosition]=useState(0);
  // Freeze the session order while ratings update the schedule.
  const [ordered]=useState(()=>{
    const order=[level,...levels.filter(value=>value!==level)];
    const due=order.flatMap(value=>dueWords(progress,value));
    const marked=new Set(due.map(word=>word.id));
    const orderedWords=order.flatMap(value=>vocabulary.filter(word=>word.level===value));
    const fresh=orderedWords.filter(word=>!progress.cards[word.id]);
    const future=orderedWords.filter(word=>progress.cards[word.id]&&!marked.has(word.id));
    return mode==='due'?(due.length?due:fresh.slice(0,5)):[...due,...fresh,...future];
  });
  const [voice,setVoice]=useState('');
  const shown=useMemo(()=>ordered.filter(word=>!query.trim()||(word.word+' '+word.meaning+' '+word.topic).toLowerCase().includes(query.trim().toLowerCase())),[ordered,query]);
  const card=shown[position];
  function move(index:number) {setPosition(index);setRevealed(false);setVoice('');}
  function rate(word:Word,good:boolean) {add({kind:'card',word:word.id,good});move(position+1);}
  return <>
    <div className="panel cards-controls"><label className="search"><Search size={18}/><input type="search" value={query}
      aria-label={t('ابحث عن مفردة','Search vocabulary')} placeholder={t('ابحث عن كلمة أو معنى…','Find a term or meaning…')} onChange={e=>{setQuery(e.target.value);move(0);}}/></label>
      <button className="btn secondary" onClick={onPractice}>{t('اختبر المفردات','Vocabulary quiz')}</button></div>
    <section className="panel flash-panel">
      <div className="spread"><span className="tag">{mode==='due'?t('جلسة مراجعة','Review session'):t('بطاقات المفردات','Vocabulary cards')}</span><span className="muted small">{Math.min(position+1,shown.length)} / {shown.length}</span></div>
      {card?<><button className={'flashcard '+(revealed?'revealed':'')} aria-expanded={revealed} onClick={()=>setRevealed(old=>!old)}>
        <span className="muted small" dir="auto">{card.topic}</span><strong dir="ltr" lang="en">{card.word}</strong>
        {revealed?<span dir="rtl" lang="ar">{card.meaning}</span>:<span className="small muted">{t('اضغط لإظهار المعنى','Tap to reveal meaning')}</span>}</button>
        <div className="spread card-footer"><button className="icon-btn" aria-label={t('البطاقة السابقة','Previous card')} disabled={position===0} onClick={()=>move(position-1)}><ChevronRight size={19}/></button>
          <button className="btn secondary" onClick={()=>setVoice(say(card.word)?t('يجري تشغيل النطق','Playing word'):t('خدمة الصوت غير متاحة','Speech unavailable'))}><Volume2 size={17}/>{t('استمع','Listen')}</button>
          <button className="icon-btn" aria-label={t('البطاقة التالية','Next card')} disabled={position+1>=shown.length} onClick={()=>move(position+1)}><ChevronLeft size={19}/></button></div>
        {voice&&<p className="small muted" role="status">{voice}</p>}
        {revealed&&<div className="button-row centered"><button className="btn secondary" onClick={()=>rate(card,false)}><RotateCw size={16}/>{t('أعدها قريبًا','Review soon')}</button>
          <button className="btn primary" onClick={()=>rate(card,true)}><Check size={18}/>{t('تذكّرتها','I remembered')}</button></div>}
      </>:<div className="empty"><Layers3/><h2>{query?t('لا نتائج مطابقة','No matching cards'):t('انتهت مجموعة البطاقات','Deck complete')}</h2>
        {position>0&&<button className="btn secondary" onClick={()=>move(0)}>{t('عودة لبداية المجموعة','Return to the first card')}</button>}</div>}
    </section>
  </>;
}
export {Productive};
