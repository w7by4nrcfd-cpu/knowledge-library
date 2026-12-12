'use client';
import {useState} from 'react';
import {Bookmark,Check} from 'lucide-react';
import {storyActivities} from '../content/story-activities';
import {readingTokens,storyWord} from '../content/story-glossary';
import {questionsFor,vocabulary} from '../content/curriculum';
import type {Story} from '../content/stories';
import type {Question,Unit} from '../content/types';
import type {NewEntry,Progress} from '../lib/learning';
import {nextPathStage,pathLabels,pathStages,type PathStage} from '../lib/path';
import {AccentAudio} from './accent-audio';
import {PathSpeaking} from './path-speaking';
import {PlayAudio,Quiz,type Translate} from './quiz';
import {StoryReader} from './reading';
import {ReviewCenter} from './review-center';

export function Journey({item,stage,t,progress,add,goStage,onQuiz,home}:{item:Story|Unit;stage:PathStage;t:Translate;progress:Progress;
  add:(e:NewEntry)=>void;goStage:(next:PathStage)=>void;onQuiz:(items:Question[])=>void;home:()=>void}) {
  const story='sentences' in item?item:undefined;
  const unit='grammar' in item?item:undefined;
  const guide=story&&storyActivities[story.id];
  const [audioChapter,setAudioChapter]=useState(0);
  const complete=progress.paths[item.id]??{};
  function advance() {
    if(!complete[stage])add({kind:'path-step',source:item.id,step:stage});
    const next=nextPathStage(stage);
    if(next)goStage(next);else home();
  }
  const focus=story&&guide?.focus.flatMap(([number,term])=>{
    const sentence=story.sentences[number-1];
    if(!sentence)return [];
    const word=readingTokens(sentence.english).flatMap(token=>{
      const found=storyWord(sentence,token.index);
      return found?.term===term?[found]:[];
    })[0];
    return word?[word]:[];
  });
  const title=story?t(story.arabicTitle,story.title):unit?t(unit.titleAr,unit.title):item.title;
  const chapter=story?.biography?.chapters[audioChapter];
  const surfaces=story?.sentences.slice(chapter?.start??0,chapter?.end);
  return <article className="journey">
    <header className="journey-header"><h1>{title}</h1>
      {t('ar','en')==='ar'&&<p dir="ltr" lang="en">{item.title}</p>}
    </header>
    <nav className="journey-steps" aria-label={t('خطوات التعلّم','Learning steps')}>
      {pathStages.map((step,index)=><button type="button" key={step} aria-current={stage===step?'step':undefined}
        onClick={()=>goStage(step)}>
        <span className="step-index" aria-hidden="true">{complete[step]?<Check size={15}/>:index+1}</span>{t(...pathLabels[step])}
      </button>)}
    </nav>
    {stage==='read'&&(story?<StoryReader story={story} t={t} progress={progress} add={add} onQuiz={onQuiz} onAdvance={advance} embedded/>:
      unit&&<section className="panel path-panel"><h2>{t('اقرأ النص','Read the passage')}</h2>
        <p className="path-reading" dir="ltr" lang="en">{unit.reading}</p>
        <details><summary>{t('قاعدة من النص','Grammar in context')}</summary><p>{t(unit.ruleAr,unit.rule)}</p><p lang="en" dir="ltr">{unit.example}</p></details>
        <button className="btn primary" onClick={advance}>{t('تابع إلى المفردات','Continue to vocabulary')}</button>
      </section>)}
    {stage==='words'&&<section className="panel path-panel">
      <h2>{t('مفردات من هذا النص','Words from this text')}</h2>
      {story&&<div className="path-words">{focus?.map(word=><div key={word.id}>
        <div className="spread"><strong dir="ltr" lang="en">{word.term}</strong>
        <button type="button" className="icon-btn" aria-pressed={progress.savedReadingWords.has(word.id)}
          aria-label={t(`احفظ ${word.term}`,`Save ${word.term}`)} onClick={()=>add({kind:'story-word',word:word.id,
            saved:!progress.savedReadingWords.has(word.id),sentence:word.sentenceId})}><Bookmark size={19}/></button></div>
        <p dir="rtl" lang="ar">{word.meaning}</p><small lang="en" dir="ltr">{word.example}</small>
      </div>)}</div>}
      {unit&&<div className="path-words">{vocabulary.filter(word=>word.unit===unit.id).slice(0,8).map(word=><div key={word.id}><strong dir="ltr" lang="en">{word.word}</strong><p dir="rtl" lang="ar">{word.meaning}</p></div>)}</div>}
      <button className="btn primary" onClick={advance}>{t('تابع إلى الاستماع','Continue to listening')}</button>
    </section>}
    {stage==='listen'&&<section className="panel path-panel">
      <h2>{t('استمع وافهم','Listen and understand')}</h2>
      {guide&&<p>{t(...guide.listening)}</p>}
      {story&&<>
        {story.biography&&<label className="audio-accent">{t('الفصل','Chapter')}
          <select className="simple-select" value={audioChapter} onChange={event=>setAudioChapter(Number(event.target.value))}>
            {story.biography.chapters.map((value,i)=><option key={value.start} value={i}>{t(...value.title)}</option>)}
          </select></label>}
        <AccentAudio track={`audio/stories/${story.id}-${audioChapter+1}.mp3`} label={t('شغّل السرد','Play narration')} t={t}/>
        <details><summary>{t('اعرض النص الصوتي','Show transcript')}</summary><p className="path-reading" dir="ltr" lang="en">{surfaces?.map(value=>value.english).join(' ')}</p></details>
      </>}
      {unit&&<PlayAudio unit={unit} t={t}/>}
      <button className="btn primary" onClick={advance}>{t('تابع إلى المحادثة','Continue to conversation')}</button>
    </section>}
    {stage==='speak'&&<PathSpeaking conversation={guide?.conversation} unit={unit} t={t} initial={progress.dialogues[item.id]??(unit?progress.drafts['speaking'+unit.id]??'':'')}
      onSave={text=>{add({kind:'path-dialogue',source:item.id,text});advance();}}/>}
    {stage==='check'&&<Quiz items={story?.questions??[...questionsFor(item.id,'reading'),...questionsFor(item.id,'listening')]} t={t} add={add}
      onExit={()=>complete.check?goStage('review'):goStage('listen')} onFinish={()=>{if(!complete.check)add({kind:'path-step',source:item.id,step:'check'});}}/>}
    {stage==='review'&&<>
      <ReviewCenter progress={progress} t={t} add={add} source={item.id} back={()=>goStage('words')}/>
      <button className="btn primary journey-done" onClick={advance}>{t('أنه المسار','Finish learning path')}</button>
    </>}
  </article>;
}
