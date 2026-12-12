'use client';
import {useCallback,useEffect,useMemo,useRef,useState,type Ref} from 'react';
import {Bookmark,Check,Clock3,Volume2} from 'lucide-react';
import {questionById} from '../content/curriculum';
import type {KnowledgeEntry,KnowledgeGloss,KnowledgeMeta} from '../content/knowledge/schema';
import type {NewEntry,Progress} from '../lib/learning';
import {pathLabels,pathStages,nextPathStage,type PathStage} from '../lib/path';
import {timingWordCount,useNarratedWord,type ReaderAids,type ReaderSentence} from '../lib/reader-aids';
import {AudioPlayer} from './audio-player';
import {difficulty,kindLabel} from './knowledge-shelf';
import {KnowledgeParagraph} from './knowledge-lines';
import {say,Voice} from './productive';
import {Quiz,type Translate} from './quiz';
import {ReviewCenter} from './review-center';

type DataProps={entry:KnowledgeEntry;progress:Progress;t:Translate;add:(event:NewEntry)=>void;aids?:ReaderAids};
const paragraphKey=(id:string,index:number)=>id+'-p'+index;
const noGlossary:ReaderAids['glossary']={};
const ignoreCheckpoint=()=>{};

function KnowledgeAudio({id,chapter,t,onProgress}:{id:string;chapter:number;t:Translate;onProgress?:(seconds:number,key:string)=>void}) {
  const [accent,setAccent]=useState('us');
  const stem=id+'-c'+(chapter+1)+'-';
  const track=stem+accent;
  return <section className="knowledge-audio">
    <label>{t('اللهجة','Accent')}<select value={accent} onChange={e=>{setAccent(e.target.value);onProgress?.(NaN,stem+e.target.value);}}>
      <option value="us">{t('أمريكية','American')}</option><option value="gb">{t('بريطانية','British')}</option>
    </select></label>
    <AudioPlayer key={track} src={'/knowledge/audio/'+track+'.mp3'} t={t} label={t('شغّل الفصل','Play chapter')}
      onProgress={onProgress?seconds=>onProgress(seconds,track):undefined}/>
  </section>;
}

function SaveTerm({word,t,progress,add}:Pick<DataProps,'t'|'progress'|'add'>&{word:KnowledgeGloss}) {
  const saved=progress.savedReadingWords.has(word.id);
  return <button type="button" className="icon-btn" aria-pressed={saved}
    aria-label={saved?t('إزالة الكلمة','Remove term'):t('احفظ الكلمة','Save term')}
    onClick={()=>add({kind:'story-word',word:word.id,sentence:word.sentenceId,saved:!saved})}>
    <Bookmark size={19} fill={saved?'currentColor':'none'}/>
  </button>;
}

function KnowledgePassage({entry,progress,add,t,aids,chapter,start,narrated,onCheckpoint,list}:{
  entry:KnowledgeEntry;progress:Progress;add:DataProps['add'];t:Translate;aids?:ReaderAids;
  chapter:number;start:number;narrated:number;onCheckpoint:(index:number)=>void;list?:Ref<HTMLDivElement>;
}) {
  const rows=useMemo(()=>{
    const sentences:ReaderSentence[][]=aids?.paragraphs[chapter]??entry.chaptersData[chapter].paragraphs.map(text=>[[text,null]]);
    let offset=0;
    return sentences.map((paragraph,index)=>{
      const id=paragraphKey(entry.id,start+index);
      const from=offset;
      offset+=paragraph.reduce((count,line)=>count+timingWordCount(line[0]),0);
      return {id,from,to:offset,paragraph,glosses:entry.glosses.filter(word=>word.sentenceId===id),
        onOpen:()=>onCheckpoint(start+index)};
    });
  },[aids,chapter,entry,onCheckpoint,start]);
  const saveTerm=useCallback((word:KnowledgeGloss)=><SaveTerm word={word} t={t} progress={progress} add={add}/>,[add,progress,t]);
  return <div ref={list} className="knowledge-passage" lang="en" dir="ltr">
    {rows.map(row=><div key={row.id} id={list?row.id:undefined}>
      <KnowledgeParagraph sentences={row.paragraph} narrated={narrated>=row.from&&narrated<row.to?narrated-row.from:-1}
        t={t} glosses={row.glosses} glossary={aids?.glossary??noGlossary} onOpen={row.onOpen} saveTerm={saveTerm}/>
    </div>)}
  </div>;
}

function Reader({entry,progress,add,t,aids,advance}:DataProps&{advance:()=>void}) {
  const starts=entry.chaptersData.map((_,index)=>entry.chaptersData.slice(0,index).reduce((sum,current)=>sum+current.paragraphs.length,0));
  const initial=progress.reading[entry.id]?.sentence??0;
  const [chapter,setChapter]=useState(()=>starts.findLastIndex(start=>start<=initial));
  const narration=useNarratedWord();
  const lastWritten=useRef(initial);
  const list=useRef<HTMLDivElement>(null);
  const section=entry.chaptersData[chapter];
  const start=starts[chapter];
  useEffect(()=>{
    if(initial===starts[chapter])return;
    const row=document.getElementById(paragraphKey(entry.id,initial));
    if(row)requestAnimationFrame(()=>row.scrollIntoView({block:'center'}));
    // Initial restoration is independent of later scroll checkpoints.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);
  useEffect(()=>{
    let timer=0;
    const save=()=>{
      window.clearTimeout(timer);
      timer=window.setTimeout(()=>{
        if(!list.current||window.scrollY<1)return;
        const line=window.innerHeight*.32;
        if(list.current.getBoundingClientRect().top>line||list.current.getBoundingClientRect().bottom<0)return;
        const cursor=[...list.current.children].findIndex(el=>el.getBoundingClientRect().bottom>line);
        if(cursor<0||lastWritten.current===start+cursor)return;
        lastWritten.current=start+cursor;
        add({kind:'story-position',story:entry.id,sentence:start+cursor});
      },250);
    };
    window.addEventListener('scroll',save,{passive:true});
    return ()=>{window.clearTimeout(timer);window.removeEventListener('scroll',save);};
  },[add,entry.id,start]);
  const mark=useCallback((index:number)=>{
    if(lastWritten.current===index)return;
    lastWritten.current=index;
    add({kind:'story-position',story:entry.id,sentence:index});
  },[add,entry.id]);
  function move(next:number) {
    mark(starts[next]);narration.progress(NaN,'');setChapter(next);window.scrollTo(0,0);
  }
  return <section className="knowledge-reader">
    <label className="knowledge-chapter-label">{t('الفصل','Chapter')}
      <select value={chapter} onChange={e=>move(Number(e.target.value))}>
        {entry.chaptersData.map((value,i)=><option key={i} value={i}>{i+1}. {t(value.titleAr,value.title)}</option>)}
      </select>
    </label>
    <details className="panel knowledge-narration"><summary>{t('استمع أثناء القراءة','Listen while reading')}</summary>
      <KnowledgeAudio id={entry.id} chapter={chapter} t={t} onProgress={narration.progress}/></details>
    <h2 lang="en" dir="ltr">{section.title}</h2>
    <KnowledgePassage entry={entry} t={t} progress={progress} add={add} aids={aids} chapter={chapter} start={start}
      list={list} narrated={narration.word} onCheckpoint={mark}/>
    {chapter===0&&<figure className="knowledge-illustration"><img src={entry.cover} loading="lazy" width={864} height={486}
      alt=""/><figcaption className="muted">{t('رسم توضيحي مستوحى من الموضوع','Editorial illustration inspired by the topic')}</figcaption></figure>}
    <details className="panel"><summary>{t('ملخص الفصل بالعربية','Arabic chapter recap')}</summary><p dir="rtl" lang="ar">{section.summaryAr}</p></details>
    <div className="button-row">
      {!!chapter&&<button className="btn secondary" onClick={()=>move(chapter-1)}>{t('الفصل السابق','Previous chapter')}</button>}
      {chapter+1<entry.chaptersData.length?<button className="btn primary" onClick={()=>move(chapter+1)}>{t('الفصل التالي','Next chapter')}</button>:
        <button className="btn primary" onClick={()=>{add({kind:'story-finished',story:entry.id});advance();}}>{t('أتممت القراءة · المفردات','Finish reading · Vocabulary')}</button>}
    </div>
    {entry.sources.length>0&&<section className="panel knowledge-sources"><h2>{t('المصادر','Sources')}</h2>
      <ol>{entry.sources.map(source=><li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label}</a></li>)}</ol>
    </section>}
    <a className="muted small" href="/knowledge/reader/ATTRIBUTION.txt" target="_blank" rel="noreferrer">{t('مصادر المعجم والترجمة','Dictionary and translation credits')}</a>
  </section>;
}

function ResponseBox({label,initial,onSave,t,voice=false}:{label:string;initial?:string;onSave:(text:string)=>void;t:Translate;voice?:boolean}) {
  const [text,setText]=useState(initial??'');
  const [saved,setSaved]=useState(false);
  return <div className="knowledge-response">
    {voice&&<Voice t={t} onText={sentence=>{setText(value=>(value+' '+sentence).trim().slice(0,6000));setSaved(false);}}/>}
    <label>{label}<textarea lang="en" dir="ltr" maxLength={6000} rows={5} value={text}
      onChange={event=>{setText(event.target.value);setSaved(false);}}/></label>
    <div className="button-row"><button className="btn secondary" disabled={!text.trim()} onClick={()=>{onSave(text.trim());setSaved(true);}}>
      {t('احفظ إجابتي','Save my answer')}</button>{saved&&<small role="status">{t('حُفظت على جهازك','Saved on this device')}</small>}</div>
  </div>;
}

function Practice({entry,stage,t,progress,add,aids,advance,goStage}:DataProps&{stage:PathStage;advance:()=>void;goStage:(step:PathStage)=>void}) {
  const [quiz,setQuiz]=useState(false);
  const narration=useNarratedWord();
  const draft=(task:'summary'|'listen'|'recall')=>progress.libraryWriting[entry.id+':'+task];
  const write=(task:'summary'|'listen'|'recall')=>(text:string)=>add({kind:'library-writing',story:entry.id,task,text});
  const next=<button className="btn primary" onClick={advance}>{t('تابع','Continue')}</button>;
  if(stage==='read')return <Reader entry={entry} t={t} progress={progress} add={add} aids={aids} advance={advance}/>;
  if(stage==='review')return <div className="knowledge-stage">
    <ReviewCenter progress={progress} t={t} add={add} source={entry.id} back={()=>goStage('words')}/>{next}
  </div>;
  if(stage==='check'&&quiz)return <Quiz items={entry.questionIds.map(id=>questionById[id])} t={t} add={add} onExit={()=>setQuiz(false)}/>;
  return <section className="panel knowledge-stage">
    {stage==='words'&&<>
      <h2>{t('مفردات من النص','Vocabulary in context')}</h2>
      <p>{t('استرجع المعنى من الجملة ثم قارن. احفظ الكلمات لتظهر في جدول المراجعة.','Recall the meaning from its sentence, then compare. Save words for spaced review.')}</p>
      <div className="path-words">{entry.glosses.map(word=><div key={word.id}>
        <div className="spread"><strong lang="en" dir="ltr">{word.term}</strong><SaveTerm word={word} t={t} progress={progress} add={add}/></div>
        <small lang="en" dir="ltr">{word.example}</small><details><summary>{t('المعنى','Meaning')}</summary><p dir="rtl" lang="ar">{word.meaning}</p></details>
      </div>)}</div>
    </>}
    {stage==='listen'&&<>
      <h2>{t('استمع واسترجع','Listen and reconstruct')}</h2>
      <p lang="en" dir="ltr">{entry.listening.prompt}</p><p>{t(entry.listening.promptAr,entry.listening.prompt)}</p>
      <KnowledgeAudio id={entry.id} chapter={entry.listening.chapter} t={t} onProgress={narration.progress}/>
      <ResponseBox label={t('إجابتك بالإنجليزية','Your answer in English')} initial={draft('listen')} onSave={write('listen')} t={t}/>
      <details><summary>{t('النص والمراجعة الذاتية','Transcript and self-check')}</summary>
        <KnowledgePassage entry={entry} progress={progress} add={add} t={t} aids={aids} chapter={entry.listening.chapter}
          start={entry.chaptersData.slice(0,entry.listening.chapter).reduce((n,c)=>n+c.paragraphs.length,0)}
          narrated={narration.word} onCheckpoint={ignoreCheckpoint}/>
        <p dir="auto">{entry.listening.model}</p></details>
    </>}
    {stage==='speak'&&<>
      <h2>{t('تحدث عن الموضوع','Discuss the topic')}</h2>
      <ol lang="en" dir="ltr">{entry.speaking.map(prompt=><li key={prompt}>{prompt}</li>)}</ol>
      <p className="muted">{t('تحدث بصوتك أو اكتب ردًا. التفريغ الصوتي يعتمد على دعم المتصفح.','Speak aloud or write a response. Transcription depends on browser support.')}</p>
      <button className="btn secondary" onClick={()=>say(entry.speaking[0])}><Volume2 size={18}/>{t('استمع إلى السؤال الأول','Hear the first question')}</button>
      <ResponseBox label={t('احتفظ بمسودة المحادثة','Keep a speaking draft')} initial={progress.dialogues[entry.id]}
        onSave={text=>add({kind:'path-dialogue',source:entry.id,text})} t={t} voice/>
    </>}
    {stage==='check'&&<>
      <h2>{t('الفهم والاستنتاج','Comprehension and inference')}</h2>
      <button className="btn secondary" onClick={()=>setQuiz(true)}>{t('ابدأ اختبار الفهم','Start comprehension quiz')}</button>
      <h3>{t('استرجاع مفتوح','Open recall')}</h3>
      {entry.recall.map(task=><div key={task.prompt}><p lang="en" dir="ltr">{task.prompt}</p>
        <details><summary>{t('قارن بعد أن تجيب','Compare after answering')}</summary><p lang="en" dir="ltr">{task.model}</p></details></div>)}
      <ResponseBox label={t('اكتب إجابات الاسترجاع','Write your recall answers')} initial={draft('recall')} onSave={write('recall')} t={t}/>
      <h3>{t('لخّص بالإنجليزية','Summarize in English')}</h3><p lang="en" dir="ltr">{entry.summary.prompt}</p>
      <ResponseBox label={t('ملخصك','Your summary')} initial={draft('summary')} onSave={write('summary')} t={t}/>
      <details><summary>{t('معيار المراجعة الذاتية','Self-check checklist')}</summary><ul lang="en" dir="ltr">{entry.summary.checklist.map(point=><li key={point}>{point}</li>)}</ul></details>
    </>}
    {next}
  </section>;
}

export function KnowledgeJourney({item,stage,progress,t,add,goStage,home}:{item:KnowledgeMeta;stage:PathStage;t:Translate;progress:Progress;add:(event:NewEntry)=>void;
  goStage:(stage:PathStage)=>void;home:()=>void}) {
  const [entry,setEntry]=useState<KnowledgeEntry>();
  const [aids,setAids]=useState<ReaderAids>();
  const [failure,setFailure]=useState(false);
  const [retry,setRetry]=useState(0);
  const id=item.id;
  useEffect(()=>{
    const controller=new AbortController();
    const original=fetch('/knowledge/entries/'+id+'.json',{signal:controller.signal}).then(response=>{
      if(!response.ok)throw new Error('Missing article');
      return response.json() as Promise<KnowledgeEntry>;
    });
    const translation=fetch('/knowledge/reader/'+id+'.json',{signal:controller.signal}).then(response=>
      response.ok?response.json() as Promise<ReaderAids>:undefined).catch(()=>undefined);
    Promise.all([original,translation]).then(([value,support])=>{
      if(!controller.signal.aborted){setAids(support);setEntry(value);}
    }).catch(()=>{
      if(!controller.signal.aborted)setFailure(true);
    });
    return ()=>controller.abort();
  },[id,retry]);
  const completed=progress.paths[id]??{};
  const saved=progress.favorites.has(id);
  function advance() {
    add({kind:'path-step',source:id,step:stage});
    const next=nextPathStage(stage);
    if(next)goStage(next);else home();
  }
  return <article className="journey knowledge-journey">
    <header className="journey-header">
      <div className="spread"><div><h1>{t(item.titleAr,item.title)}</h1><p dir="ltr" lang="en">{item.title}</p></div>
        <button className="icon-btn" aria-pressed={saved} aria-label={saved?t('إزالة من المفضلة','Remove from favorites'):t('إضافة للمفضلة','Add to favorites')}
          onClick={()=>add({kind:'library-favorite',story:id,saved:!saved})}><Bookmark size={20} fill={saved?'currentColor':'none'}/></button></div>
      <div className="knowledge-meta"><span>{kindLabel(item.kind,t)}</span><bdi>{item.level}</bdi><span>{difficulty(item.level,t)}</span>
        <span><Clock3 size={16}/>{item.minutes} {t('دقيقة','min')}</span><span>{item.words.toLocaleString()} {t('كلمة','words')}</span>
        <span>{item.chapters} {t('فصل','chapters')}</span></div>
    </header>
    <nav className="journey-steps" aria-label={t('خطوات التعلّم','Learning steps')}>{pathStages.map((value,i)=>
      <button key={value} aria-current={stage===value?'step':undefined} onClick={()=>goStage(value)}>
        <span className="step-index">{completed[value]?<Check size={15}/>:i+1}</span>{t(...pathLabels[value])}</button>)}</nav>
    {entry?<Practice key={stage} entry={entry} stage={stage} t={t} progress={progress} add={add} aids={aids} advance={advance} goStage={goStage}/>:
      failure?<section className="panel empty" role="status"><p>{t('تعذّر تحميل النص.','The article could not load.')}</p>
        <button className="btn secondary" onClick={()=>{setFailure(false);setRetry(retry+1);}}>{t('إعادة المحاولة','Retry')}</button></section>:
        <p role="status">{t('يُحمّل النص…','Loading the article…')}</p>}
  </article>;
}
