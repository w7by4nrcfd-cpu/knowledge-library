import type {Question} from '../content/types';

export const dayMs=86_400_000;
const intervals=[10/1440,1,3,7,16,35];
export type Spacing={box:number; due:number; reviews:number};
export type Mistake=Spacing & {first:number;last:number;failures:number;lastVariant:string;varied:boolean};

export function schedule(previous:Spacing|undefined, good:boolean, at:number):Spacing {
  if (good && previous && previous.due>at) return {...previous,reviews:previous.reviews+1};
  const box=good?Math.min(intervals.length-1,(previous?.box??0)+1):0;
  return {box,due:at+intervals[box]*dayMs,reviews:(previous?.reviews??0)+1};
}

export function updateMistake(previous:Mistake|undefined, correct:boolean, at:number, variant:string, isVariant:boolean):Mistake|undefined {
  if(!previous && correct)return;
  if(!correct)return {box:0,due:previous?schedule(previous,false,at).due:at,first:previous?.first??at,last:at,failures:(previous?.failures??0)+1,
    reviews:(previous?.reviews??0)+Number(!!previous),lastVariant:variant,varied:false};
  if(!previous)return;
  const spaced=schedule(previous,true,at);
  const varied=previous.varied||(isVariant&&previous.due<=at);
  return {...previous,...spaced,last:at,lastVariant:variant,varied};
}

export const cardStatus=(spacing:Spacing|undefined):'new'|'learning'|'mastered'=>!spacing?'new':spacing.box>=3?'mastered':'learning';
export const reviewStatus=(item:Mistake,hasVariant:boolean):'learning'|'mastered'=>item.box>=3&&(!hasVariant||item.varied)?'mastered':'learning';

export function relatedQuestions(question:Question,pool:Question[]) {
  return pool.filter(candidate=>candidate.id!==question.id && candidate.skill===question.skill &&
    (candidate.parallelTo===question.id||(question.skill==='grammar'&&candidate.topic===question.topic)||
    (question.skill==='vocabulary'&&question.concept&&candidate.concept===question.concept)));
}
