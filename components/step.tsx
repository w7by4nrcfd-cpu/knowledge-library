'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import {BookOpenText,Check,Clock3,FileCheck,PenLine,RotateCcw,X} from 'lucide-react';
import type {Translate} from './quiz';

type Kind='grammar'|'reading';
type Item={id:string;q:string;options:string[];answer:number;topic?:string|null;passage?:string|null;recalled?:boolean;solved?:boolean};
type ModelInfo={model:number;count:number};
type Index={grammar:ModelInfo[];reading:ModelInfo[]};
type Score={best:number;last:number;at:number};
type Scores=Record<string,Score>;
type Mode='exam'|'practice';

const SCORES_KEY='step-model-scores';
const loadScores=():Scores=>{try{return JSON.parse(localStorage.getItem(SCORES_KEY)??'{}');}catch{return {};}};
const saveScore=(key:string,percent:number)=>{
  try {
    const all=loadScores();const old=all[key];
    all[key]={best:Math.max(old?.best??0,percent),last:percent,at:Date.now()};
    localStorage.setItem(SCORES_KEY,JSON.stringify(all));
  } catch {}
};
const kindLabel=(kind:Kind,t:Translate)=>kind==='grammar'?t('القواعد','Grammar'):t('القراءة','Reading');

export function StepCenter({t,onActive}:{t:Translate;onActive?:(active:boolean)=>void}) {
  const [index,setIndex]=useState<Index>();
  const [failed,setFailed]=useState(false);
  const [kind,setKind]=useState<Kind>('grammar');
  const [mode,setMode]=useState<Mode>('exam');
  const [scores,setScores]=useState<Scores>({});
  const [active,setActive]=useState<{kind:Kind;model:number;mode:Mode}>();
  useEffect(()=>{onActive?.(!!active);},[active,onActive]);
  useEffect(()=>{
    setScores(loadScores());
    fetch('/step/index.json').then(r=>r.ok?r.json():Promise.reject()).then(setIndex).catch(()=>setFailed(true));
  },[]);
  if(active)return <StepTest key={active.kind+active.model+active.mode} {...active} t={t}
    exit={()=>{setActive(undefined);setScores(loadScores());window.scrollTo({top:0,behavior:'instant'});}}/>;
  const models=index?.[kind]??[];
  return <section className="panel step-center">
    <div className="step-head">
      <span className="icon-bubble"><FileCheck/></span>
      <div><h2>{t('نماذج اختبار STEP','STEP practice tests')}</h2>
        <p className="muted small">{t('نماذج القواعد والقراءة المتكررة، بأسئلة اختيار من متعدد ومراجعة كاملة للإجابات.','Recurring grammar and reading models, with multiple-choice questions and a full answer review.')}</p></div>
    </div>
    <div className="step-controls">
      <div className="segment" role="group" aria-label={t('القسم','Section')}>
        <button type="button" aria-pressed={kind==='grammar'} onClick={()=>setKind('grammar')}><PenLine size={16}/>{t('القواعد','Grammar')}</button>
        <button type="button" aria-pressed={kind==='reading'} onClick={()=>setKind('reading')}><BookOpenText size={16}/>{t('القراءة','Reading')}</button>
      </div>
      <div className="segment" role="group" aria-label={t('طريقة الحل','Mode')}>
        <button type="button" aria-pressed={mode==='exam'} onClick={()=>setMode('exam')}>{t('اختبار','Test')}</button>
        <button type="button" aria-pressed={mode==='practice'} onClick={()=>setMode('practice')}>{t('تدريب بتصحيح فوري','Practice')}</button>
      </div>
    </div>
    <p className="muted small">{mode==='exam'?t('وقت محدد، والتصحيح بعد التسليم.','Timed, marked after you submit.'):t('بدون وقت، وتظهر الإجابة الصحيحة بعد كل سؤال.','Untimed, with the correct answer after each question.')}</p>
    {failed?<p className="feedback negative">{t('تعذّر تحميل النماذج. تحقق من الاتصال وأعد المحاولة.','Could not load the tests. Check your connection and try again.')}</p>:
    !index?<p className="muted">{t('تُحمَّل النماذج…','Loading tests…')}</p>:
    <div className="step-grid">
      {models.map(({model,count})=>{
        const score=scores[kind+'-'+model];
        return <button type="button" key={model} className="step-model" onClick={()=>{setActive({kind,model,mode});window.scrollTo({top:0,behavior:'instant'});}}>
          <span className="step-model-num"><bdi>{model}</bdi></span>
          <span className="step-model-copy"><strong>{t('النموذج','Model')} <bdi>{model}</bdi></strong>
            <small><bdi>{count}</bdi> {t('سؤالًا','questions')}</small></span>
          {score?<span className={'step-model-score'+(score.best>=80?' high':'')}><bdi>{score.best}%</bdi></span>:null}
        </button>;
      })}
    </div>}
  </section>;
}

function StepTest({kind,model,mode,t,exit}:{kind:Kind;model:number;mode:Mode;t:Translate;exit:()=>void}) {
  const [items,setItems]=useState<Item[]>();
  const [failed,setFailed]=useState(false);
  const [picks,setPicks]=useState<Record<string,number>>({});
  const [checked,setChecked]=useState<Record<string,boolean>>({});
  const [position,setPosition]=useState(0);
  const [done,setDone]=useState(false);
  const [started]=useState(Date.now);
  const [now,setNow]=useState(started);
  const [onlyWrong,setOnlyWrong]=useState(false);
  const finishRef=useRef<()=>void>(()=>{});
  useEffect(()=>{fetch(`/step/${kind}/${model}.json`).then(r=>r.ok?r.json():Promise.reject()).then(setItems).catch(()=>setFailed(true));},[kind,model]);
  const minutes=items?Math.max(10,Math.round(items.length*(kind==='reading'?1.2:.75))):0;
  const timed=mode==='exam';
  const remaining=Math.max(0,minutes*60-Math.floor((now-started)/1000));
  useEffect(()=>{
    if(!timed||done||!items)return;
    const timer=window.setInterval(()=>setNow(Date.now()),500);
    return ()=>window.clearInterval(timer);
  },[timed,done,items]);
  useEffect(()=>{finishRef.current=finish;});
  useEffect(()=>{if(timed&&items&&remaining===0&&!done)finishRef.current();},[timed,items,remaining,done]);
  const right=useMemo(()=>items?items.filter(item=>picks[item.id]===item.answer).length:0,[items,picks]);
  function finish() {
    if(!items||done)return;
    setDone(true);saveScore(kind+'-'+model,Math.round(right*100/items.length));window.scrollTo({top:0,behavior:'instant'});
  }
  const title=<span className="tag">{kindLabel(kind,t)} · {t('النموذج','Model')} <bdi>{model}</bdi></span>;
  if(failed)return <section className="panel quiet-panel"><p className="feedback negative">{t('تعذّر تحميل النموذج.','Could not load this model.')}</p>
    <button className="btn secondary" onClick={exit}>{t('رجوع','Back')}</button></section>;
  if(!items)return <section className="panel quiet-panel"><p className="muted">{t('يُحمَّل النموذج…','Loading…')}</p></section>;
  if(done){
    const percent=Math.round(right*100/items.length);
    const shown=items.map((item,i)=>({item,i})).filter(({item})=>!onlyWrong||picks[item.id]!==item.answer);
    return <section className="step-result">
      <div className="panel summary-card">
        {title}
        <div className="result-number" dir="ltr">{percent}%</div>
        <p className="muted">{t(`أجبت إجابة صحيحة عن ${right} من ${items.length} سؤالًا.`,`You answered ${right} of ${items.length} correctly.`)}</p>
        <div className="step-result-bar" aria-hidden="true"><span style={{width:percent+'%'}}/></div>
        <div className="button-row centered">
          <button className="btn primary" onClick={()=>{setPicks({});setChecked({});setPosition(0);setDone(false);setNow(Date.now());}}><RotateCcw size={17}/>{t('أعد النموذج','Retake')}</button>
          <button className="btn secondary" onClick={exit}>{t('كل النماذج','All models')}</button>
        </div>
      </div>
      <div className="spread"><h2>{t('مراجعة الإجابات','Answer review')}</h2>
        <label className="step-filter"><input type="checkbox" checked={onlyWrong} onChange={e=>setOnlyWrong(e.target.checked)}/>{t('الأخطاء فقط','Mistakes only')}</label></div>
      <ol className="step-review">
        {shown.map(({item,i})=>{
          const pick=picks[item.id];const ok=pick===item.answer;
          return <li key={item.id} className={'panel '+(ok?'is-right':'is-wrong')}>
            <div className="step-review-head"><span className="step-q-num"><bdi>{i+1}</bdi></span>{ok?<Check size={18}/>:<X size={18}/>}
              {item.topic&&<span className="tag">{item.topic}</span>}
              {item.solved&&<span className="tag" title={t('الملف لا يحدد إجابة لهذا السؤال، فاستُنتجت من القطعة.','The source marks no answer; it was worked out from the passage.')}>{t('إجابة مستنتجة من القطعة','Answer worked out from the passage')}</span>}</div>
            <p className="step-question" dir="ltr" lang="en">{item.q}</p>
            <p className="step-answer-line wrong-line" hidden={ok}><span>{t('إجابتك','Your answer')}</span><bdi dir="ltr">{pick===undefined?t('لم تُجب','Unanswered'):item.options[pick]}</bdi></p>
            <p className="step-answer-line right-line"><span>{t('الصحيحة','Correct')}</span><bdi dir="ltr">{item.options[item.answer]}</bdi></p>
          </li>;
        })}
      </ol>
    </section>;
  }
  const item=items[position];
  const pick=picks[item.id];
  const reveal=mode==='practice'&&checked[item.id];
  const answered=Object.keys(picks).length;
  const last=position===items.length-1;
  return <section className="panel step-test">
    <div className="spread">
      <div className="button-row">{title}
        {timed&&<span className={'timer'+(remaining<120?' timer-low':'')} dir="ltr" aria-label={t('الوقت المتبقي','Time left')}><Clock3 size={16}/>{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,'0')}</span>}</div>
      <button className="icon-btn" aria-label={t('إنهاء المحاولة','Leave test')} onClick={()=>{if(window.confirm(t('هل تريد مغادرة النموذج؟ لن تُحفظ إجاباتك.','Leave this test? Your answers will not be saved.')))exit();}}><X size={20}/></button>
    </div>
    <div className="flash-progress">
      <div className="quiz-progress" role="progressbar" aria-label={t('الأسئلة المُجابة','Answered')} aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={answered}>
        <span style={{width:answered*100/items.length+'%'}}/></div>
      <bdi className="flash-count">{position+1} / {items.length}</bdi>
    </div>
    {item.topic&&<p className="step-topic"><BookOpenText size={16}/><span dir="ltr" lang="en">{item.topic}</span></p>}
    {item.passage&&<details className="step-passage"><summary>{t('اقرأ القطعة','Read the passage')}</summary>
      <div dir="ltr" lang="en">{item.passage.split('\n\n').map((part,i)=><p key={i}>{part}</p>)}</div></details>}
    <h2 className="step-question" dir="ltr" lang="en">{item.q}</h2>
    <div className="options" role="group" aria-label={t('اختيارات الإجابة','Answer options')}>
      {item.options.map((option,i)=><button key={i} type="button" disabled={reveal}
        onClick={()=>setPicks({...picks,[item.id]:i})}
        className={'option '+(reveal&&i===item.answer?'correct':reveal&&pick===i?'wrong':pick===i?'selected':'')}>
        <span className="option-letter">{String.fromCharCode(65+i)}</span>
        <span dir="ltr" lang="en">{option}</span>{reveal&&i===item.answer&&<Check size={18}/>}
      </button>)}
    </div>
    {reveal&&<p className={'feedback '+(pick===item.answer?'positive':'negative')}>{pick===item.answer?t('إجابة صحيحة.','Correct.'):t('الإجابة الصحيحة: ','Correct answer: ')+(pick===item.answer?'':item.options[item.answer])}</p>}
    <details className="exam-questions"><summary>{t('التنقل بين الأسئلة','Jump to question')}</summary><div className="exam-jump">
      {items.map((x,i)=><button key={x.id} type="button" aria-current={position===i?'step':undefined} className={picks[x.id]!==undefined?'answered':''}
        onClick={event=>{setPosition(i);const box=event.currentTarget.closest('details');if(box)box.open=false;}}>{i+1}</button>)}
    </div></details>
    <div className="spread step-nav">
      <button className="btn secondary" disabled={position===0} onClick={()=>setPosition(position-1)}>{t('السابق','Previous')}</button>
      {mode==='practice'&&!reveal?<button className="btn primary" disabled={pick===undefined} onClick={()=>setChecked({...checked,[item.id]:true})}>{t('تحقق','Check')}</button>:
        !last?<button className="btn primary" onClick={()=>setPosition(position+1)}>{t('التالي','Next')}</button>:
        <button className="btn primary" onClick={()=>{if(answered<items.length&&!window.confirm(t(`بقي ${items.length-answered} سؤالًا بدون إجابة. تسليم النموذج؟`,`${items.length-answered} unanswered. Submit anyway?`)))return;finish();}}>{t('تسليم النموذج','Submit')}</button>}
    </div>
  </section>;
}
