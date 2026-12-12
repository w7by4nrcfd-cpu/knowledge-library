'use client';
import {useState} from 'react';
import {BookOpen,Brain,Check,BookmarkMinus} from 'lucide-react';
import {reviewCandidates,questionById,unitById,vocabulary} from '../content/curriculum';
import {knowledgeById,knowledgeCards} from '../content/knowledge/catalog';
import {storyById} from '../content/stories';
import {savedStoryCards} from '../lib/reading';
import {cardStatus,relatedQuestions,reviewStatus} from '../lib/review';
import type {NewEntry,Progress} from '../lib/learning';
import type {Question} from '../content/types';
import {Quiz,type Translate} from './quiz';

type ReviewCard={id:string;term:string;meaning:string;example?:string;topic:string};
type Group='new'|'learning'|'mastered';
type Attempt={original:string;question:Question};
const groups:Group[]=['new','learning','mastered'];
const labels:Record<Group,[string,string]>={new:['جديدة','New'],learning:['قيد التعلّم','Learning'],mastered:['متقنة','Mastered']};

export function ReviewCenter({progress,t,add,source,back}:{progress:Progress;t:Translate;add:(entry:NewEntry)=>void;source?:string;back:()=>void}) {
  const [mode,setMode]=useState<'words'|'mistakes'>('words');
  const [group,setGroup]=useState<Group>('new');
  const [queue,setQueue]=useState<ReviewCard[]>([]);
  const [index,setIndex]=useState(0);
  const [revealed,setRevealed]=useState(false);
  const [attempt,setAttempt]=useState<Attempt>();
  const now=Date.now();
  const knowledgeSaved=[...progress.savedReadingWords].flatMap(id=>{
    const card=knowledgeCards[id];
    return card&&(!source||source===card.storyId)?[{...card,topic:knowledgeById[card.storyId].title}]:[];
  });
  const words:ReviewCard[]=[...knowledgeSaved,...savedStoryCards(progress).cards.filter(card=>!source||card.storyId===source)
    .map(card=>({...card,topic:storyById[card.storyId].title})),
  ...vocabulary.filter(card=>(source===card.unit)||(!source&&progress.cards[card.id]))
    .map(card=>({...card,term:card.word}))];
  const inGroup=words.filter(card=>cardStatus(progress.cards[card.id])===group);
  const due=words.filter(card=>(progress.cards[card.id]?.due??0)<=now);
  const mistakes=Object.entries(progress.mistakeHistory)
    .filter(([id])=>!source||questionById[id].source===source)
    .map(([id,item])=>{
      const original=questionById[id];
      const alternatives=relatedQuestions(original,reviewCandidates);
      const status=reviewStatus(item,alternatives.length>0);
      return {id,item,original,alternatives,status};
    }).sort((a,b)=>a.item.due-b.item.due);
  const card=queue[index];
  const date=(at:number)=>new Date(at).toLocaleDateString(t('ar-SA','en-GB'),{month:'short',day:'numeric',year:'numeric'});
  function rate(good:boolean) {
    add({kind:'card',word:card.id,good});setIndex(index+1);setRevealed(false);
  }
  function launch(item:typeof mistakes[number]) {
    const alternatives=item.alternatives.filter(q=>q.id!==item.item.lastVariant);
    const choice=alternatives.length?alternatives[item.item.box%alternatives.length]:item.original;
    setAttempt({original:item.id,question:choice});
  }
  if(attempt)return <Quiz key={attempt.original+'-'+attempt.question.id} items={[attempt.question]} t={t} add={add}
    onAnswer={(question,pick)=>add({kind:'mistake-review',q:attempt.original,variant:question.id,pick})} onExit={()=>setAttempt(undefined)}/>;
  if(queue.length)return <section className="panel flash-panel">
    <div className="spread"><h2>{t('جلسة المراجعة','Review session')}</h2><button className="btn text-button" onClick={()=>setQueue([])}>{t('العودة للمراجعة','Back to review')}</button></div>
    {card?<><div className="flash-progress"><div className="quiz-progress" role="progressbar" aria-label={t('تقدّم الجلسة','Session progress')}
        aria-valuemin={0} aria-valuemax={queue.length} aria-valuenow={index}><span style={{width:index*100/queue.length+'%'}}/></div>
      <bdi className="flash-count">{index+1} / {queue.length}</bdi></div>
      <button type="button" className="flashcard" aria-expanded={revealed} onClick={()=>setRevealed(!revealed)}>
        <strong lang="en" dir="ltr">{card.term}</strong>
        {revealed?<span dir="rtl" lang="ar">{card.meaning}</span>:<span>{t('استرجع المعنى ثم اضغط لإظهاره','Recall the meaning, then tap to reveal')}</span>}
        {card.example&&<small dir="ltr" lang="en">{card.example}</small>}
      </button>
      {revealed&&<div className="rate-row"><button className="rate-btn rate-again" onClick={()=>rate(false)}>{t('أعدها قريبًا','Review soon')}</button>
        <button className="rate-btn rate-good" onClick={()=>rate(true)}>{t('استرجعت المعنى','I recalled it')}</button></div>}
    </>:<div className="empty"><Check/><p>{t('انتهت الجلسة. ستظهر الكلمات مجددًا عند حلول موعدها.','Session complete. Words return when they are due.')}</p>
      <button className="btn primary" onClick={()=>setQueue([])}>{t('تم','Done')}</button></div>}
  </section>;
  return <section className="review-sheet">
    <nav className="segment" aria-label={t('أقسام المراجعة','Review areas')}>
      <button type="button" aria-pressed={mode==='words'} onClick={()=>setMode('words')}><BookOpen size={17}/>{t('الكلمات','Words')}</button>
      <button type="button" aria-pressed={mode==='mistakes'} onClick={()=>setMode('mistakes')}><Brain size={17}/>{t('الأخطاء','Mistakes')}</button>
    </nav>
    {mode==='words'?<>
      {due.length>0&&<button className="btn primary" onClick={()=>{setQueue(due.slice(0,12));setIndex(0);setRevealed(false);}}>
        {t('ابدأ مراجعة المستحق','Review due items')} · <bdi>{due.length}</bdi></button>}
      <div className="review-filters" aria-label={t('حالة التعلّم','Learning stage')}>
        {groups.map(value=><button key={value} className="btn secondary" type="button" aria-pressed={group===value} onClick={()=>setGroup(value)}>
          {t(...labels[value])} <bdi>{words.filter(word=>cardStatus(progress.cards[word.id])===value).length}</bdi></button>)}
      </div>
      {inGroup.length?<ul className="review-list">{inGroup.slice(0,40).map(word=><li className="panel" key={word.id}>
        <div className="spread"><strong dir="ltr" lang="en">{word.term}</strong><small className="muted" dir="auto">{word.topic}</small>
          {progress.savedReadingWords.has(word.id)&&<button type="button" className="icon-btn"
            aria-label={t(`أزل ${word.term} من المراجعة`,`Remove ${word.term} from review`)}
            onClick={()=>add({kind:'story-word',word:word.id,saved:false})}><BookmarkMinus size={17}/></button>}</div>
        <p dir="rtl" lang="ar">{word.meaning}</p>
        {word.example&&<p className="muted" dir="ltr" lang="en">{word.example}</p>}
        {progress.cards[word.id]&&<small className="muted">{t('المراجعة التالية','Next review')} <bdi>{date(progress.cards[word.id].due)}</bdi></small>}
      </li>)}</ul>:<div className="panel empty"><p>{t('لا توجد كلمات في هذه المرحلة. احفظ مفرداتك من القارئ أو افتح بطاقات الوحدة.','No words at this stage. Save them from a story or open a unit deck.')}</p>
        {!source&&<button className="btn secondary" onClick={back}>{t('افتح المكتبة','Open library')}</button>}</div>}
    </>:mistakes.length?<ul className="review-list">{mistakes.map(item=><li className="panel" key={item.id}>
      <p lang="en" dir="ltr"><strong>{item.original.prompt}</strong></p>
      <p className="muted small"><bdi>{storyById[item.original.source??'']?.title??knowledgeById[item.original.source??'']?.title??unitById[item.original.source??'']?.title??item.original.topic}</bdi> · {t('آخر محاولة','Last attempt')} <bdi>{date(item.item.last)}</bdi> · {t('مرات الخطأ','Misses')} <bdi>{item.item.failures}</bdi></p>
      {item.item.due<=now?<button className="btn secondary" onClick={()=>launch(item)}>{item.alternatives.length?t('تدرّب بسياق آخر','Practise a variation'):t('أعد الاسترجاع','Recall again')}</button>:
        <small className="muted">{t(...labels[item.status])} · {t('تستحق في','Due')} <bdi>{date(item.item.due)}</bdi></small>}
    </li>)}</ul>:<div className="panel empty"><p>{t('تظهر محاولاتك غير الصحيحة هنا مع موعد مراجعتها.','Missed answers will appear here with a review date.')}</p></div>}
  </section>;
}
