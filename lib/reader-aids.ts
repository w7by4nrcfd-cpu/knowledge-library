import {useCallback,useEffect,useRef,useState} from 'react';

export type ReaderSentence=[english:string,arabic:string|null,reviewed?:boolean];
export type ReaderAids={paragraphs:ReaderSentence[][][];glossary:Record<string,[meaning:string,automatic:boolean]>};
export type WordCue=[start:number,end:number,index:number];

export const normalizeReaderWord=(word:string)=>word.toLowerCase().replace(/[’‘]/g,"'").replaceAll('‑','-');

export function timingWordCount(text:string) {
  return [...text.matchAll(/[A-Za-z]+(?:[’‘'‑-][A-Za-z]+)*|[0-9]+(?:[.,][0-9]+)*/g)].length;
}

export function readerWords(sentence:string) {
  return [...sentence.matchAll(/[A-Za-zÀ-ÖØ-öø-ÿĀ-ſ]+(?:[’‘'‑-][A-Za-zÀ-ÖØ-öø-ÿĀ-ſ]+)*|[0-9]+(?:[.,][0-9]+)*/g)].map(match=>({
    text:match[0],key:normalizeReaderWord(match[0]),start:match.index,end:match.index+match[0].length,slots:timingWordCount(match[0]),
  }));
}

export function activeReaderWord(cues:WordCue[],seconds:number) {
  const milliseconds=seconds*1000;
  let low=0,high=cues.length;
  while(low<high){
    const mid=(low+high)>>>1;
    if(cues[mid][0]<=milliseconds)low=mid+1;
    else high=mid;
  }
  const cue=cues[low-1];
  return cue&&milliseconds<cue[1]?cue[2]:-1;
}

export function useNarratedWord() {
  const [word,setWord]=useState(-1);
  const request=useRef<AbortController|null>(null);
  const timing=useRef<{key:string;cues:WordCue[]}>({key:'',cues:[]});
  const latest=useRef(-1);

  useEffect(()=>()=>request.current?.abort(),[]);

  const progress=useCallback((seconds:number,key:string)=>{
    if(timing.current.key!==key){
      request.current?.abort();
      const controller=new AbortController();
      request.current=controller;
      timing.current={key,cues:[]};
      if(key)fetch(`/knowledge/timing/${key}.json`,{signal:controller.signal}).then(response=>{
        if(!response.ok)throw new Error('Word timing is unavailable');
        return response.json() as Promise<{cues:WordCue[]}>;
      }).then(value=>{
        if(!controller.signal.aborted)timing.current={key,cues:value.cues};
      }).catch(()=>{});
    }
    const next=activeReaderWord(timing.current.cues,seconds);
    if(next!==latest.current){latest.current=next;setWord(next);}
  },[]);
  return {word,progress};
}
