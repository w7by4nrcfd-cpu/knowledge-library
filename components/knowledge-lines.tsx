'use client';

import {Fragment,memo,useState,type KeyboardEvent,type ReactNode} from 'react';
import {Volume2,X} from 'lucide-react';
import type {KnowledgeGloss} from '../content/knowledge/schema';
import {normalizeReaderWord,readerWords,timingWordCount,type ReaderAids,type ReaderSentence} from '../lib/reader-aids';
import {say} from './productive';
import type {Translate} from './quiz';

type Lookup={term:string;meaning:string;automatic?:boolean;editorial?:KnowledgeGloss};

function Line({sentence,offset,narrated,t,glosses,glossary,onOpen,saveTerm}:{
  sentence:ReaderSentence;offset:number;narrated:number;t:Translate;glosses:KnowledgeGloss[];
  glossary:ReaderAids['glossary'];onOpen:()=>void;saveTerm:(word:KnowledgeGloss)=>ReactNode;
}) {
  const [english,arabic,reviewed]=sentence;
  const [show,setShow]=useState(false);
  const [chosen,setChosen]=useState<{index:number;lookup:Lookup}>();
  const [focused,setFocused]=useState(0);
  const [speechUnavailable,setSpeechUnavailable]=useState(false);
  const tokens=readerWords(english);
  const contextual=new Map<number,KnowledgeGloss>();
  const comparable=(text:string)=>normalizeReaderWord(text).replace(/\s+/g,' ').trim();
  const line=comparable(english);
  for(const gloss of [...glosses].sort((a,b)=>b.term.length-a.term.length)){
    const phrase=readerWords(gloss.term).map(word=>word.key);
    const example=comparable(gloss.example);
    if((!example.includes(line)&&!line.includes(example))||!phrase.length)continue;
    const at=tokens.findIndex((_,i)=>phrase.every((key,j)=>key===tokens[i+j]?.key));
    if(at>=0)phrase.forEach((_,j)=>{if(!contextual.has(at+j))contextual.set(at+j,gloss);});
  }
  function keys(event:KeyboardEvent<HTMLSpanElement>){
    if(event.key==='Escape'){setChosen(undefined);return;}
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
    const words=[...event.currentTarget.querySelectorAll('button')];
    const current=words.indexOf(event.target as HTMLButtonElement);
    if(current<0)return;
    const next=event.key==='Home'?0:event.key==='End'?words.length-1:current+(event.key==='ArrowRight'?1:-1);
    event.preventDefault();words[Math.max(0,Math.min(words.length-1,next))]?.focus();
  }
  let cursor=0;
  let cue=offset;
  const rendered=tokens.map((token,index)=>{
    const leading=english.slice(cursor,token.start);cursor=token.end;
    const speaking=narrated>=cue&&narrated<cue+token.slots;cue+=token.slots;
    const gloss=contextual.get(index);
    const definition=Object.hasOwn(glossary,token.key)?glossary[token.key]:undefined;
    const number=/^[0-9]/.test(token.text)?token.text.replace(/[0-9]/g,digit=>'٠١٢٣٤٥٦٧٨٩'[Number(digit)]).replaceAll(',','٬').replaceAll('.','٫'):undefined;
    const lookup:Lookup=gloss?{term:gloss.term,meaning:gloss.meaning,editorial:gloss}:
      {term:token.text,meaning:definition?.[0]??number??t('لم يتوفر معنى معجمي. راجع ترجمة الجملة.','No dictionary entry. See the sentence translation.'),
        automatic:definition?.[1]};
    const selected=index===chosen?.index;
    return <Fragment key={token.start}>{leading}
      <button type="button" tabIndex={focused===index?0:-1} onFocus={()=>setFocused(index)}
        className={'sentence-word'+(gloss?' knowledge-reviewed-word':'')+(selected?' chosen':'')+(speaking?' narrated-word':'')}
        aria-expanded={selected} onClick={()=>{setSpeechUnavailable(false);setChosen(selected?undefined:{index,lookup});onOpen();}}>{token.text}</button>
    </Fragment>;
  });
  return <div className="knowledge-line">
    <div className="knowledge-line-row">
      <span dir="ltr" lang="en" onKeyDown={keys}>{rendered}{english.slice(cursor)}</span>
      <button type="button" className="sentence-action translate-action" aria-pressed={show} onClick={()=>{setShow(!show);onOpen();}}>
        {t('ترجمة','Translate')}
      </button>
    </div>
    {chosen&&<aside className="knowledge-definition" dir="rtl" lang="ar" aria-label={t('معنى الكلمة','Word meaning')}>
      <div className="spread"><strong lang="en" dir="ltr">{chosen.lookup.term}</strong>
        <button type="button" className="icon-btn" aria-label={t('أغلق المعنى','Close meaning')} onClick={()=>setChosen(undefined)}><X size={18}/></button></div>
      <p>{chosen.lookup.meaning}</p>
      <small className="muted">{chosen.lookup.editorial?t('معنى سياقي','Contextual meaning'):chosen.lookup.automatic?
        t('معنى آلي للكلمة. راجع ترجمة الجملة للسياق.','Machine word gloss. Check the sentence for context.'):
        t('معنى معجمي. راجع ترجمة الجملة للسياق.','Dictionary gloss. Check the sentence for context.')}</small>
      <div className="button-row">
        <button type="button" className="icon-btn" aria-label={t('اسمع نطق الكلمة','Hear this word')}
          onClick={()=>setSpeechUnavailable(!say(chosen.lookup.term))}><Volume2 size={18}/></button>
        {chosen.lookup.editorial&&saveTerm(chosen.lookup.editorial)}
      </div>
      {speechUnavailable&&<small role="status">{t('نطق الكلمة غير متاح في هذا المتصفح.','Word pronunciation is unavailable in this browser.')}</small>}
    </aside>}
    {show&&<div className="knowledge-sentence-ar" lang="ar" dir="rtl" role="status">
      {arabic?<><p>{arabic}</p>{!reviewed&&<small className="muted">{t('ترجمة آلية للجملة','Machine sentence translation')}</small>}</>:
        <p>{t('ترجمة هذه الجملة غير متاحة.','The translation for this sentence is unavailable.')}</p>}
    </div>}
  </div>;
}

export const KnowledgeParagraph=memo(function KnowledgeParagraph({sentences,narrated,t,glosses,glossary,onOpen,saveTerm}:{
  sentences:ReaderSentence[];narrated:number;t:Translate;glosses:KnowledgeGloss[];glossary:ReaderAids['glossary'];
  onOpen:()=>void;saveTerm:(word:KnowledgeGloss)=>ReactNode;
}){
  let offset=0;
  return <>{sentences.map((sentence,index)=>{
    const start=offset;
    offset+=timingWordCount(sentence[0]);
    return <Line key={index} sentence={sentence} offset={start} narrated={narrated} t={t} glosses={glosses}
      glossary={glossary} onOpen={onOpen} saveTerm={saveTerm}/>;
  })}</>;
});
