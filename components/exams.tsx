'use client';
import {useEffect,useRef,useState} from 'react';
import {BookOpen,Check,Clock3,FileCheck,Flag,GraduationCap,X} from 'lucide-react';
import {questionById} from '../content/curriculum';
import {stepSummaries} from '../content/step-summaries';
import {StepCenter} from './step';
import {levels,type Level} from '../content/types';
import {chooseExam,examScore,nextLevel,placementDecision,practicalUnits,promote,skills,type ActiveExamMode,type ExamMode,type NewEntry,type Progress,type Result} from '../lib/learning';
import {countWords} from '../lib/writing';
import {Checklist,Voice} from './productive';
import {Context,Options,type Translate} from './quiz';

const durations={placement:0,promotion:45,comprehensive:35};
export function examLabel(mode:ExamMode,t:Translate) {
  return ({
    placement:t('تحديد المستوى','Placement test'),step:t('تدريب STEP','STEP practice'),ielts:t('تدريب IELTS Academic','IELTS Academic practice'),
    promotion:t('اختبار الترقية','Promotion assessment'),comprehensive:t('اختبار شامل','Comprehensive test'),
  })[mode];
}

export function Exam({mode,level,variant,t,add,exit}:{mode:ActiveExamMode;level:Level;variant:number;t:Translate;add:(e:NewEntry)=>void;exit:()=>void}) {
  const [tier,setTier]=useState(mode==='placement'?0:levels.indexOf(level));
  const actual=levels[tier];
  const [picks,setPicks]=useState<Record<string,number>>({});
  const [position,setPosition]=useState(0);
  const [attempts,setAttempts]=useState<Result[]>([]);
  const [stage,setStage]=useState<'items'|'production'|'result'>('items');
  const [text,setText]=useState('');
  const [speech,setSpeech]=useState('');
  const [writingChecks,setWritingChecks]=useState<boolean[]>([]);
  const [speakingChecks,setSpeakingChecks]=useState<boolean[]>([]);
  const [started]=useState(Date.now);
  const [now,setNow]=useState(started);
  const finishing=useRef(false);
  const items=chooseExam(mode,actual,variant);
  const row=items[position];
  const full=items.every(item=>picks[item.id]!==undefined);
  const minutes=durations[mode];
  const remaining=Math.max(0,minutes*60-Math.floor((now-started)/1000));
  const production=mode==='promotion';
  const chosenUnits=practicalUnits(actual);
  const practiceUnit=chosenUnits[variant%chosenUnits.length];
  const productive=countWords(text)>=25&&countWords(speech)>=12&&writingChecks.filter(Boolean).length===3&&speakingChecks.filter(Boolean).length===3;
  const finishRef=useRef<()=>void>(()=>{});
  function finish(expired=false) {
    if(finishing.current||stage==='result') return;
    if(!expired&&stage==='items'&&production) {setStage('production');return;}
    finishing.current=true;
    const result:Result={mode,level:actual,ids:items.map(x=>x.id),picks:items.map(x=>picks[x.id]??-1),
      productive:production&&stage==='production'&&productive,minutes:Math.min(minutes||1000,(Date.now()-started)/60000)};
    add({kind:'exam',result});
    if(stage==='production') {
      if(countWords(text)>0) add({kind:'writing',unit:practiceUnit.id,text:text.trim()});
      if(countWords(speech)>0) add({kind:'speaking',unit:practiceUnit.id,text:speech.trim()});
    }
    const nextAttempts=[...attempts,result];
    setAttempts(nextAttempts);
    if(mode==='placement'&&examScore(result).right>=6&&skills.every(skill=>examScore(result).bySkill[skill].right>=1)&&tier<2) {
      setTier(tier+1);setPosition(0);setPicks({});finishing.current=false;
    } else setStage('result');
  }
  useEffect(()=>{finishRef.current=()=>finish(true);});
  useEffect(()=>{
    if(!minutes||stage==='result') return;
    const interval=window.setInterval(()=>setNow(Date.now()),250);
    return ()=>window.clearInterval(interval);
  },[minutes,stage]);
  useEffect(()=>{if(minutes&&remaining===0&&stage!=='result')finishRef.current();},[minutes,remaining,stage]);

  if(stage==='result') {
    const last=attempts[attempts.length-1],score=examScore(last),placement=placementDecision(attempts);
    const upgrade=mode==='promotion'&&promote(levels[levels.indexOf(level)-1],last)===level;
    return <section className="panel exam-body">
      <div className="summary-card"><span className="icon-bubble"><FileCheck/></span><h2>{t('نتيجة الاختبار','Assessment result')}</h2>
        <div className="result-number" dir="ltr">{mode==='placement'?(placement.pass?placement.level:t('مراجعة B1','Review B1')):score.percent+'%'}</div>
        <p className="muted">{mode==='placement'?(placement.pass?t('توصية بمسار داخل الأكاديمية بناءً على عينة أسئلة.','An Academy training recommendation based on a sample of questions.'):
          t('ابدأ بمراجعة B1. هذه المحاولة لم تحقق حد B1 في الاختبار.','Start with B1 review. This attempt did not reach the B1 threshold.')):
          mode==='promotion'?(upgrade?t(`فتحت المسار التدريبي ${level} داخل الأكاديمية.`,`You unlocked the ${level} Academy practice track.`):t('الترقية تتطلب 80٪ إجمالًا، وثلثي كل مهارة على الأقل، وإكمال المراجعة الذاتية للكتابة والمحادثة.','Promotion requires 80% overall, at least two-thirds in each skill and completed writing and speaking self-review.')):
          t(`أجبت بصورة صحيحة عن ${score.right} من ${last.ids.length} سؤالًا.`,`You answered ${score.right} of ${last.ids.length} questions correctly.`)}</p>
        {production&&<p className="small muted">{t('الكتابة والمحادثة تُراجعان ذاتيًا، والنتيجة الرقمية تخص الأسئلة المصححة آليًا.','Writing and speaking use self-review. The numerical score covers the automatically marked questions.')}</p>}
        <button className="btn primary" onClick={exit}>{t('رجوع إلى مركز الاختبارات','Return to exams')}</button>
      </div>
      {attempts.map(result=><details key={result.level} className="model"><summary>{t('راجع مفتاح الإجابة','Review answer key')} · {result.level} · {examScore(result).right}/{result.ids.length}</summary>
        <ol className="exam-review">{result.ids.map((id,i)=>{const item=questionById[id];return <li key={id}>
          <strong dir="ltr" lang="en">{item.prompt}</strong>
          <p dir="auto">{t('اختيارك','Your choice')} · {item.options[result.picks[i]]??t('لم تجب','Unanswered')}</p>
          <p dir="auto">{t('الإجابة','Answer')} · {item.options[item.answer]}</p><p dir="rtl" lang="ar">{item.why}</p>
        </li>;})}</ol></details>)}
    </section>;
  }
  return <section className="panel exam-body">
    <div className="spread"><div className="button-row"><span className="tag">{examLabel(mode,t)}</span>
      {!!minutes&&<span className="timer" dir="ltr" aria-label={t('الوقت المتبقي','Time left')}><Clock3 size={16}/>{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,'0')}</span>}</div>
      <button className="icon-btn" aria-label={t('إنهاء المحاولة','Leave assessment')} onClick={()=>{if(window.confirm(t('هل تريد مغادرة المحاولة الجارية؟','Leave this in-progress assessment?')))exit();}}><X size={20}/></button></div>
    {stage==='production'?<>
      <h2>{t('الكتابة والمحادثة','Writing and speaking')}</h2>
      <p className="muted">{t('اكتب ردًا واضحًا وتحدث بصوت عالٍ، ثم راجع أداءك وفق القائمة. يمكنك حفظ المسودات حتى إذا بقيت بنود المراجعة غير مكتملة.','Write a clear response, speak aloud, then use the checklist. Drafts can be saved even if self-review is incomplete.')}</p>
      <h3>{t('مهمة الكتابة','Writing task')}</h3><p className="passage" dir="ltr" lang="en">{practiceUnit.writing}</p>
      <textarea aria-label={t('رد الكتابة في الاختبار','Exam writing response')} rows={6} dir="ltr" lang="en" value={text} maxLength={6000} onChange={e=>setText(e.target.value)}/>
      <Checklist kind="writing" values={writingChecks} onChange={setWritingChecks} t={t}/>
      <h3>{t('مهمة المحادثة','Speaking task')}</h3><p className="passage" dir="ltr" lang="en">{practiceUnit.speaking}</p>
      <Voice t={t} onText={value=>setSpeech(old=>(old+' '+value).trimStart().slice(0,6000))}/>
      <textarea aria-label={t('رد المحادثة في الاختبار','Exam speaking response')} rows={5} dir="ltr" lang="en" value={speech} maxLength={6000} onChange={e=>setSpeech(e.target.value)}/>
      <Checklist kind="speaking" values={speakingChecks} onChange={setSpeakingChecks} t={t}/>
      <button className="btn primary" onClick={()=>finish()}>{t('تسليم الاختبار','Submit assessment')}</button>
    </>:<>
      <div className="quiz-progress"><span style={{width:Object.keys(picks).length*100/items.length+'%'}}/></div>
      <p className="muted small">{t('سؤال','Question')} {position+1} / {items.length}</p>
      <Context key={row.source+row.skill} question={row} t={t} exam/>
      <h2 className="english-question" dir="ltr" lang="en">{row.prompt}</h2>
      <Options question={row} selected={picks[row.id]??-1} onSelect={pick=>setPicks({...picks,[row.id]:pick})} t={t}/>
      <details className="exam-questions"><summary>{t('التنقل بين الأسئلة','Jump to question')}</summary><div className="exam-jump">
        {items.map((item,i)=><button key={item.id} title={t('سؤال','Question')+' '+(i+1)} aria-current={position===i?'step':undefined}
          className={picks[item.id]!==undefined?'answered':''} onClick={event=>{setPosition(i);const details=event.currentTarget.closest('details');if(details)details.open=false;}}>{i+1}</button>)}
      </div></details>
      <div className="spread"><button className="btn secondary" disabled={position===0} onClick={()=>setPosition(position-1)}>{t('السابق','Previous')}</button>
        {position<items.length-1?<button className="btn primary" onClick={()=>setPosition(position+1)}>{t('التالي','Next')}</button>:
          <button className="btn primary" disabled={!full} onClick={()=>finish()}>{production?t('انتقل إلى الكتابة والمحادثة','Continue to writing and speaking'):t('تسليم هذا القسم','Submit section')}</button>}</div>
      {!full&&position===items.length-1&&<p className="muted small">{t('أجب عن الأسئلة المتبقية قبل التسليم.','Answer the remaining questions before submitting.')}</p>}
    </>}
  </section>;
}

export function ExamMenu({progress,level,t,open}:{progress:Progress;level:Level;t:Translate;open:(mode:ActiveExamMode,level:Level)=>void}) {
  const target=nextLevel(progress.ceFR);
  const modes:[ActiveExamMode,string,string][]=[
    ['comprehensive','24 سؤالًا في القواعد والمفردات والقراءة والاستماع.','24 questions across grammar, vocabulary, reading and listening.'],
    ['promotion',target?`20 سؤالًا على مستوى ${target} مع مراجعة ذاتية للكتابة والمحادثة.`:'اكتمل المسار اللغوي في هذه النسخة.',
      target?`20 questions at ${target}, with writing and speaking self-review.`:'You have reached the final track in this edition.'],
  ];
  const [stepActive,setStepActive]=useState(false);
  return <>
    <StepCenter t={t} onActive={setStepActive}/>
    {!stepActive&&<>
    <div className="item-grid">
      {modes.map(([mode,ar,en])=><section className="panel exam-tile" key={mode}><span className="icon-bubble">{mode==='promotion'?<GraduationCap/>:<Flag/>}</span>
        <h3>{examLabel(mode,t)}</h3><p className="muted">{t(ar,en)}</p>
        <div className="spread">
          <button className="btn secondary" disabled={mode==='promotion'&&!target} onClick={()=>open(mode,mode==='promotion'?target!:level)}>{t('ابدأ الاختبار','Start test')}</button></div>
      </section>)}
    </div>
    {stepSummaries.length>0&&<section className="panel step-summaries"><div className="button-row"><span className="icon-bubble"><BookOpen/></span><h2>{t('ملخصات STEP','STEP summaries')}</h2></div>
      {stepSummaries.map(s=><details key={s.id} className="model"><summary dir="auto">{s.title}{s.topic&&<span className="tag">{s.topic}</span>}</summary>
        <div className="passage" dir="auto" style={{whiteSpace:'pre-line'}}>{s.body}</div></details>)}
    </section>}
    <section className="panel"><h2>{t('نتائج الاختبارات','Assessment history')}</h2>
      {progress.exams.length?<div className="history">{[...progress.exams].reverse().map(event=><div className="spread" key={event.id}>
        <div className="button-row"><Check size={17}/><strong>{examLabel(event.result.mode,t)}</strong><span className="tag">{event.result.level}</span></div>
        <span dir="ltr">{examScore(event.result).percent}%</span>
      </div>)}</div>:<p className="muted">{t('ستظهر هنا نتائج الاختبارات بعد تسليمها.','Submitted assessment results will appear here.')}</p>}
    </section>
  </>}
  </>;
}
