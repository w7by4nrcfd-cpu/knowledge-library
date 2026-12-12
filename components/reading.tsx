'use client';
import {useEffect,useRef,useState,type KeyboardEvent} from 'react';
import {BookOpen,Bookmark,Check,Clock3,Search,Volume2,X} from 'lucide-react';
import {stories,storyById,type Story,type StorySentence} from '../content/stories';
import type {StoryFigure} from '../content/story-format';
import {readingMinutes,storyWord,type ReadingWord} from '../content/story-glossary';
import {readerWords,timingWordCount,useNarratedWord} from '../lib/reader-aids';
import type {Question} from '../content/types';
import type {NewEntry,Progress} from '../lib/learning';
import {storyChapterIndex} from '../lib/reading';
import type {Translate} from './quiz';
import {say} from './productive';
import {AccentAudio} from './accent-audio';
import {Artwork,Cover} from './story-cover';
import narrationCues from '../content/narration-cues.json';
import britishCues from '../content/narration-cues-gb.json';
const cues:Record<string,number[]>={...narrationCues,...britishCues};

const filterText=(text:string)=>text.normalize('NFD').replace(/\p{M}/gu,'').replace(/[أإآ]/g,'ا').toLowerCase();

function ChapterArt({figure,t}:{figure:StoryFigure;t:Translate}) {
  return <figure className="panel chapter-art">
    {'panel' in figure?<Artwork panel={figure.panel} history/>:
      // eslint-disable-next-line @next/next/no-img-element
      <img className="archive-figure" src={figure.image} alt={t(...figure.caption)} loading="lazy" decoding="async"/>}
    <figcaption className="small muted">{t(...figure.caption)}
      {'credit' in figure&&<a href={figure.credit.url} target="_blank" rel="noreferrer">{t('مصدر الصورة','Image source')} · {figure.credit.label}</a>}
    </figcaption>
  </figure>;
}

function Time({story,t}:{story:Story;t:Translate}) {
  const minutes=readingMinutes(story);
  const arabic=minutes===1?'نحو دقيقة':minutes===2?'نحو دقيقتين':`نحو ${minutes} ${minutes>10?'دقيقة':'دقائق'}`;
  return <span className="reading-time" title={t('تقدير للقراءة وفق طول القصة ومستواها','Reading estimate based on story length and level')}>
    <Clock3 size={15}/>{t(arabic,`About ${minutes} min`)}</span>;
}

export function StoryLibrary({t,open}:{t:Translate;open:(story:Story)=>void}) {
  const [query,setQuery]=useState('');
  const [category,setCategory]=useState('all');
  const filtered=stories.filter(story=>(category==='all'||(category==='history')===!!story.biography) &&
    filterText([story.title,story.arabicTitle,...story.description].join(' ')).includes(filterText(query.trim())));
  return <>
    <div className="reading-controls">
      <label className="search"><Search size={18}/><input type="search" value={query} onChange={event=>setQuery(event.target.value)}
        aria-label={t('ابحث عن قصة','Find a story')} placeholder={t('ابحث عن قصة…','Find a story…')}/></label>
      <select className="simple-select" aria-label={t('نوع القصة','Story type')} value={category} onChange={event=>setCategory(event.target.value)}>
        <option value="all">{t('كل القصص','All stories')}</option>
        <option value="history">{t('السير التاريخية','Historical biographies')}</option>
        <option value="short">{t('القصص القصيرة','Short stories')}</option>
      </select>
    </div>
    {filtered.length?<div className="story-grid">
      {filtered.map(story=><button type="button" className="panel story-tile" key={story.id} onClick={()=>open(story)}>
        <Cover story={story}/>
        <div className="story-tile-text">
          <h3>{t(story.arabicTitle,story.title)}</h3>
          <p className="story-description muted">{t(...story.description)}</p>
          <div className="story-meta"><span dir="ltr">{story.level}</span><Time story={story} t={t}/></div>
        </div>
      </button>)}
    </div>:<section className="panel empty"><BookOpen/><p>{t('لا توجد نتائج مطابقة.','No matching stories.')}</p>
      <button className="btn secondary" onClick={()=>{setQuery('');setCategory('all');}}>{t('عرض كل القصص','See all stories')}</button></section>}
  </>;
}

type ChosenWord={word:ReadingWord;sentence:string;index:number};
function EnglishLine({sentence,reading,selected,select,narrated}:{
  sentence:StorySentence;reading:Progress;selected:ChosenWord|null;select:(word:ChosenWord)=>void;narrated:number;
}) {
  const [tabStop,setTabStop]=useState(0);
  function navigate(event:KeyboardEvent<HTMLSpanElement>) {
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    const group=[...event.currentTarget.querySelectorAll<HTMLButtonElement>('button')];
    const button=event.target as HTMLButtonElement;
    const at=group.indexOf(button);
    if(at<0) return;
    const next=event.key==='Home'?0:event.key==='End'?group.length-1:Math.max(0,Math.min(group.length-1,at+(event.key==='ArrowLeft'?-1:1)));
    event.preventDefault();group[next]?.focus();
  }
  const pieces=[];
  let end=0;
  let cue=0;
  for(const [index,token] of readerWords(sentence.english).entries()){
    pieces.push(sentence.english.slice(end,token.start));end=token.end;
    const word=storyWord(sentence,token.start);
    const speaking=narrated>=cue&&narrated<cue+token.slots?' narrated-word':'';
    cue+=token.slots;
    if(!word){pieces.push(<span key={token.start} className={speaking}>{token.text}</span>);continue;}
    const active=selected?.sentence===sentence.id&&selected.index===token.start;
    pieces.push(<button type="button" key={token.start} tabIndex={tabStop===index?0:-1} onFocus={()=>setTabStop(index)}
      onClick={()=>select({word,sentence:sentence.id,index:token.start})} aria-expanded={active}
      className={'sentence-word '+(active?'chosen ':'')+(reading.savedReadingWords.has(word.id)?'word-saved':'')+speaking}>{token.text}</button>);
  }
  pieces.push(sentence.english.slice(end));
  return <span className="sentence-english" dir="ltr" lang="en" onKeyDown={navigate}>{pieces}</span>;
}

export function StoryReader({story,progress,t,add,onQuiz,onAdvance,embedded=false}:{story:Story;progress:Progress;t:Translate;
  add:(entry:NewEntry)=>void;onQuiz:(items:Question[])=>void;onAdvance?:()=>void;embedded?:boolean}) {
  const saved=progress.reading[story.id];
  const initial=useRef(saved?.sentence??0);
  const [position,setPosition]=useState(initial.current);
  const [chapterIndex,setChapterIndex]=useState(()=>storyChapterIndex(story,initial.current));
  const chapters=story.biography?.chapters;
  const chapter=chapters?.[chapterIndex];
  const chapterStart=chapter?.start??0;
  const visibleSentences=chapter?story.sentences.slice(chapter.start,chapter.end):story.sentences;
  const isLastChapter=!chapters||chapterIndex===chapters.length-1;
  const heading=useRef<HTMLHeadingElement>(null);
  const [selected,setSelected]=useState<ChosenWord|null>(null);
  const [all,setAll]=useState(false);
  const [toggled,setToggled]=useState<Set<string>>(()=>new Set());
  const [narrated,setNarrated]=useState(-1);
  const wordTiming=useNarratedWord();
  const [larger,setLarger]=useState(false);
  const [sound,setSound]=useState('');
  const article=useRef<HTMLOListElement>(null);
  const checkpoint=useRef(initial.current);
  const addRef=useRef(add);
  useEffect(()=>{addRef.current=add;},[add]);

  function mark(index:number) {
    setPosition(index);
    if(checkpoint.current===index) return;
    checkpoint.current=index;
    addRef.current({kind:'story-position',story:story.id,sentence:index});
  }
  useEffect(()=>{
    let timer=0;
    function track() {
      window.clearTimeout(timer);
      timer=window.setTimeout(()=>{
        const rows=article.current;
        if(!rows||window.scrollY<1) return;
        const rect=rows.getBoundingClientRect();
        const reference=window.innerHeight*.28;
        if(rect.top>reference||rect.bottom<0) return;
        const found=[...rows.children].findIndex(row=>row.getBoundingClientRect().bottom>=reference);
        const index=chapterStart+(found<0?rows.children.length-1:found);
        if(index<0||checkpoint.current===index) return;
        setPosition(index);checkpoint.current=index;
        addRef.current({kind:'story-position',story:story.id,sentence:index});
      },900);
    }
    window.addEventListener('scroll',track,{passive:true});
    return ()=>{window.removeEventListener('scroll',track);window.clearTimeout(timer);};
  },[story.id,chapterStart]);
  useEffect(()=>{
    if(initial.current>0) {
      const restore=window.requestAnimationFrame(()=>{
        const row=article.current?.querySelector('.current-line');
        const top=row?.getBoundingClientRect().top??0;
        if(top>window.innerHeight*.8)row?.scrollIntoView({block:'center'});
      });
      return ()=>window.cancelAnimationFrame(restore);
    }
  },[]);
  useEffect(()=>()=>{if('speechSynthesis' in window) window.speechSynthesis.cancel();},[]);
  useEffect(()=>{
    if(!selected) return;
    function close(event:globalThis.KeyboardEvent) {if(event.key==='Escape')setSelected(null);}
    window.addEventListener('keydown',close);
    return ()=>window.removeEventListener('keydown',close);
  },[selected]);

  function openChapter(index:number) {
    const next=chapters?.[index];
    if(!next) return;
    setChapterIndex(index);setSelected(null);setSound('');setNarrated(-1);wordTiming.progress(NaN,'');
    if('speechSynthesis' in window)window.speechSynthesis.cancel();
    mark(next.start);
    window.requestAnimationFrame(()=>{heading.current?.focus({preventScroll:true});heading.current?.scrollIntoView({block:'start'});});
  }
  function finishStory() {
    if(!saved?.finished) add({kind:'story-finished',story:story.id});
  }

  const track=`audio/stories/${story.id}-${chapterIndex+1}.mp3`;
  function progressAudio(seconds:number,activeTrack:string) {
    const key=track.split('/').at(-1)?.replace(/\.mp3$/,'');
    wordTiming.progress(seconds,key+(activeTrack.startsWith('audio/gb/')?'-gb':'-us'));
    const offsets=cues[activeTrack];
    if(!offsets||!Number.isFinite(seconds)){setNarrated(-1);return;}
    const next=offsets.findIndex(time=>time>seconds);
    setNarrated(chapterStart+(next<0?offsets.length-1:Math.max(0,next-1)));
  }
  function playWord(text:string) {
    setSound(say(text)?'':t('نطق الكلمة غير متاح في هذا المتصفح.','Word pronunciation is unavailable in this browser.'));
  }
  let wordOffset=0;
  return <article className={'story-reader '+(larger?'reader-large':'')}>
    {!embedded&&<header className="reader-title">
      <h1>{t(story.arabicTitle,story.title)}</h1>
      {t('ar','en')==='ar'&&<p className="story-en-title" dir="ltr" lang="en">{story.title}</p>}
    </header>}
    <div className="reader-control-row">
      {chapters&&<select className="simple-select reader-chapter" aria-label={t('اختر الفصل','Select chapter')} value={chapterIndex}
        onChange={event=>openChapter(Number(event.target.value))}>
        {chapters.map((item,index)=><option key={item.start} value={index}>{t(`${index+1}. ${item.title[0]}`,`${index+1}. ${item.title[1]}`)}</option>)}
      </select>}
      {initial.current>0&&initial.current>chapterStart&&<button type="button" className="btn text-button" onClick={()=>{
        const target=initial.current;
        const inChapter=storyChapterIndex(story,target);
        if(inChapter!==chapterIndex)setChapterIndex(inChapter);
        window.requestAnimationFrame(()=>{
          const row=document.getElementById(story.sentences[target].id);
          row?.focus({preventScroll:true});row?.scrollIntoView({block:'center'});mark(target);
        });
      }}>{t('موضع توقّفي','My reading spot')}</button>}
      <details className="reader-options"><summary>{t('خيارات القراءة','Reading options')}</summary>
        <div><label><input type="checkbox" checked={all} onChange={event=>{setAll(event.target.checked);setToggled(new Set());}}/>{t('ترجمة كل الجمل','Translate every sentence')}</label>
          <label><input type="checkbox" checked={larger} onChange={event=>setLarger(event.target.checked)}/>{t('خط أكبر','Larger text')}</label></div>
      </details>
    </div>
    <details className="reader-narration">
      <summary>{t('استمع أثناء القراءة','Listen while you read')}</summary>
      <AccentAudio key={track} track={track} t={t} label={chapter?t('استمع للفصل','Listen to the chapter'):t('استمع للقصة','Listen to the story')} onProgress={progressAudio}/>
    </details>
    {sound&&<p role="status" className="muted small">{sound}</p>}
    {chapter&&<h2 className="chapter-heading" ref={heading} tabIndex={-1}>{t(...chapter.title)}</h2>}
    <ol ref={article} className="panel story-lines">
      {visibleSentences.map((sentence,localIndex)=>{
        const wordStart=wordOffset;
        wordOffset+=timingWordCount(sentence.english);
        const index=chapterStart+localIndex;
        const translated=all!==toggled.has(sentence.id);
        const word=selected?.sentence===sentence.id?selected.word:undefined;
        const wordSaved=word&&progress.savedReadingWords.has(word.id);
        return <li id={sentence.id} key={sentence.id} tabIndex={-1} className={'story-line '+(index===position?'current-line ':'')+(index===narrated?'narration-line':'')}>
          <div className="sentence-row">
            <EnglishLine sentence={sentence} reading={progress} selected={selected} narrated={wordTiming.word-wordStart} select={item=>{
              setSelected(selected?.sentence===item.sentence&&selected.index===item.index?null:item);mark(index);
            }}/>
              <button type="button" className="sentence-action translate-action" aria-pressed={translated}
                aria-label={t(`ترجمة الجملة ${index+1}`,`Translate sentence ${index+1}`)}
                onClick={()=>{setToggled(previous=>{const next=new Set(previous);if(next.has(sentence.id))next.delete(sentence.id);else next.add(sentence.id);return next;});mark(index);}}>
                {t('ترجمة','Translate')}</button>
          </div>
          {word&&<div className="word-popup">
            <div className="word-definition" role="status">
              <strong dir="ltr" lang="en">{word.term}</strong><p dir="rtl" lang="ar">{word.meaning}</p>
              {!word.contextual&&<small className="muted">{t('معنى معجمي. راجع ترجمة الجملة للسياق.','Dictionary gloss. Check the sentence for context.')}</small>}
              {!!word.alternatives.length&&<small className="muted">{t('صياغة أخرى','Also in this context')} · {word.alternatives.join('، ')}</small>}
            </div>
            <div className="button-row">
              <button type="button" className="sentence-action" aria-label={t('اسمع نطق الكلمة','Play word pronunciation')} onClick={()=>playWord(word.term)}><Volume2 size={18}/></button>
              <button type="button" className="btn secondary" aria-pressed={wordSaved} onClick={()=>add({kind:'story-word',word:word.id,saved:!wordSaved,sentence:sentence.id})}>
                {wordSaved?<Check size={17}/>:<Bookmark size={17}/>}
                {wordSaved?t('محفوظة','Saved'):t('احفظ الكلمة','Save word')}
              </button>
              <button type="button" className="sentence-action" aria-label={t('إغلاق معنى الكلمة','Close word definition')} onClick={()=>setSelected(null)}><X size={18}/></button>
            </div>
          </div>}
          {translated&&<p className="sentence-translation" lang="ar" dir="rtl">{sentence.arabic}</p>}
        </li>;
      })}
    </ol>
    {chapter?.figure&&<details className="reader-figure"><summary>{t('صورة من الفصل','Chapter illustration')}</summary>
      <ChapterArt figure={chapter.figure} t={t}/></details>}
    <section className="panel story-complete">
      <div className="button-row">
        {chapter&&!isLastChapter?<>
          <button type="button" className="btn primary" onClick={()=>openChapter(chapterIndex+1)}>{t('الفصل التالي','Next chapter')}</button>
          <button type="button" className="btn secondary" onClick={()=>onQuiz(chapter.questions)}>{t('اختبار الفصل','Chapter quiz')}</button>
        </>:<>
          <button type="button" className="btn primary" onClick={()=>{finishStory();if(onAdvance)onAdvance();else onQuiz(story.questions);}}>
            {onAdvance?t('تابع إلى المفردات','Continue to vocabulary'):t('اختبر فهم القصة','Test your understanding')}</button>
          {!onAdvance&&!saved?.finished&&<button type="button" className="btn secondary" onClick={finishStory}>{t('أنهيت القراءة','Mark as read')}</button>}
        </>}
      </div>
      {story.biography?<details className="biography-sources">
        <summary>{t('مصادر السيرة والصور','Historical sources and image credits')}</summary>
        <ul>{story.biography.sources.map(source=><li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label}</a></li>)}</ul>
        <p className="muted small">{t('المشاهد المرسومة تصوّرات فنية، وتظهر بيانات اللوحات والوثائق التاريخية أسفل صورها.','Illustrated scenes are artistic reconstructions. Historical portraits and documents have credits below their images.')}</p>
      </details>:story.source?
        <p className="muted small">{t('إعادة صياغة تعليمية لحكاية منسوبة إلى إيسوب.','An educational retelling of a fable attributed to Aesop.')} <a href={story.source.url} target="_blank" rel="noreferrer">{t('مرجع الحكاية','Historical source')}</a></p>:
        <p className="muted small">{t('قصة أصلية من English Academy','An original English Academy story')}</p>}
    </section>
  </article>;
}
