import {diagnosticQuestions, lessons, questionById, practiceQuestions, reviewCandidates, units, vocabulary} from '../content/curriculum';
import {levels, type Level, type Question, type Skill} from '../content/types';

import {schedule,updateMistake,reviewStatus,relatedQuestions,type Spacing,type Mistake} from './review';
import type {PathStage} from './path';

export type ExamMode = 'placement'|'step'|'ielts'|'promotion'|'comprehensive';
export type Result = {mode:ExamMode; level:Level; ids:string[]; picks:number[]; productive:boolean; minutes:number};
export type Entry = {id:string; at:number} & (
  {kind:'answer'; q:string; pick:number} |
  {kind:'library-favorite'; story:string; saved:boolean} |
  {kind:'library-writing'; story:string; task:'summary'|'listen'|'recall'; text:string} |
  {kind:'card'; word:string; good:boolean} |
  {kind:'mistake-review'; q:string; variant:string; pick:number} |
  {kind:'path-step'; source:string; step:PathStage} |
  {kind:'path-dialogue'; source:string; text:string} |
  {kind:'lesson'; lesson:string} |
  {kind:'story-position'; story:string; sentence:number} |
  {kind:'story-finished'; story:string} |
  {kind:'story-word'; word:string; saved:boolean; sentence?:string} |
  {kind:'writing'|'speaking'; unit:string; text:string} |
  {kind:'goal'; goal:number} |
  {kind:'exam'; result:Result}
);
export type NewEntry = Entry extends infer E ? E extends Entry ? Omit<E,'id'|'at'> : never : never;
export type History = Entry[];
export const skills:Skill[]=['grammar','vocabulary','reading','listening'];
const DAY=86_400_000;
export const initialGoal=12;
export const todayKey=(at=Date.now())=>{
  const day=new Date(at);
  return [day.getFullYear(),String(day.getMonth()+1).padStart(2,'0'),String(day.getDate()).padStart(2,'0')].join('-');
};
export function pastDay(offset:number, now=Date.now()) {
  const date=new Date(now);
  date.setDate(date.getDate()-offset);
  return todayKey(date.getTime());
}
export const rank=(xp:number)=>Math.min(100,1+Math.floor(xp/100));
export const nextLevel=(level:Level):Level|undefined=>levels[levels.indexOf(level)+1];
export const makeEntry=(data:NewEntry):Entry=>({...data,id:crypto.randomUUID(),at:Date.now()} as Entry);
export const merge=(...histories:History[]):History=>
  [...new Map(histories.flat().map(event=>[event.id,event])).values()].sort((a,b)=>a.at-b.at || a.id.localeCompare(b.id));

export function examScore(result:Result) {
  const bySkill=Object.fromEntries(skills.map(skill=>[skill,{right:0,total:0}])) as Record<Skill,{right:number; total:number}>;
  let right=0;
  result.ids.forEach((id,i)=>{
    const item=questionById[id];
    if(!item) return;
    const correct=item.answer===result.picks[i];
    bySkill[item.skill].total++;
    bySkill[item.skill].right+=Number(correct);
    right+=Number(correct);
  });
  const percent=result.ids.length?Math.round(right*100/result.ids.length):0;
  return {right,percent,bySkill};
}

export function promote(current:Level,result:Result):Level {
  if(result.mode!=='promotion' || nextLevel(current)!==result.level || !result.productive) return current;
  const {right,bySkill}=examScore(result);
  const pass=right*100>=result.ids.length*80 && new Set(result.ids).size===result.ids.length &&
    result.ids.every(id=>questionById[id]?.level===result.level) &&
    skills.every(skill=>bySkill[skill].total>=4 && bySkill[skill].right*3>=bySkill[skill].total*2);
  return pass?result.level:current;
}

export type QuestionStat = {tries:number; correct:number; run:number; last:number; open:boolean};

export function derive(entries:History, now=Date.now()) {
  let xp=0, ceFR:Level='B1', goal=initialGoal;
  const activity:Record<string,number>={}, xpByDay:Record<string,number>={};
  const stats:Record<string,QuestionStat>={}, cards:Record<string,Spacing>={};
  const mistakeHistory:Record<string,Mistake>={};
  const paths:Record<string,Partial<Record<PathStage,number>>>={};
  const dialogues:Record<string,string>={};
  const wordContexts:Record<string,string>={};
  const completed=new Set<string>(), rewarded=new Set<string>();
  const exams:Extract<Entry,{kind:'exam'}>[]=[];
  const drafts:Record<string,string>={};
  const favorites=new Set<string>();
  const libraryWriting:Record<string,string>={};
  const reading:Record<string,{sentence:number; furthest:number; finished:boolean; at:number}>={};
  const savedReadingWords=new Set<string>();
  const skillsStats=Object.fromEntries(skills.map(skill=>[skill,{right:0,total:0}])) as Record<Skill,{right:number;total:number}>;
  const grant=(id:string,value:number,day:string)=>{
    if(rewarded.has(id)) return;
    rewarded.add(id);
    xp+=value;
    xpByDay[day]=(xpByDay[day]??0)+value;
  };
  const record=(id:string,pick:number,at:number,day:string)=>{
    const q=questionById[id];
    if(!q || pick<0 || pick>=q.options.length) return;
    const correct=pick===q.answer;
    const prev=stats[id]??{tries:0,correct:0,run:0,last:0,open:false};
    const run=correct?prev.run+1:0;
    stats[id]={tries:prev.tries+1,correct:prev.correct+Number(correct),run,last:at,open:!correct};
    const scheduled=updateMistake(mistakeHistory[id],correct,at,q.id,false);
    if(scheduled)mistakeHistory[id]=scheduled;
    skillsStats[q.skill].total++;
    skillsStats[q.skill].right+=Number(correct);
    if(correct) grant(id,10,day);
  };
  for(const e of merge(entries)) {
    const day=todayKey(e.at);
    if(e.kind==='goal') {goal=Math.min(50,Math.max(3,e.goal));continue;}
    if(e.kind==='library-favorite') {if(e.saved)favorites.add(e.story);else favorites.delete(e.story);continue;}
    if(e.kind==='library-writing') {libraryWriting[e.story+':'+e.task]=e.text;continue;}
    if(e.kind==='path-step') {(paths[e.source]??={})[e.step]=e.at;continue;}
    if(e.kind==='path-dialogue') {dialogues[e.source]=e.text;continue;}
    if(e.kind==='mistake-review') {
      const q=questionById[e.variant];
      const scheduled=q&&updateMistake(mistakeHistory[e.q],e.pick===q.answer,e.at,e.variant,e.q!==e.variant);
      if(scheduled)mistakeHistory[e.q]=scheduled;
      continue;
    }
    if(e.kind==='story-word') {
      if(e.saved) {savedReadingWords.add(e.word);if(e.sentence)wordContexts[e.word]=e.sentence;}
      else {savedReadingWords.delete(e.word);delete wordContexts[e.word];}
      continue;
    }
    if(e.kind==='story-position') {
      const previous=reading[e.story];
      reading[e.story]={sentence:e.sentence,furthest:Math.max(previous?.furthest??0,e.sentence),finished:!!previous?.finished,at:e.at};
      continue;
    }
    if(e.kind==='story-finished') {
      const previous=reading[e.story];
      if(previous?.finished) continue;
      reading[e.story]={sentence:previous?.sentence??0,furthest:previous?.furthest??0,finished:true,at:e.at};
      grant('story:'+e.story,20,day);
    }
    activity[day]=(activity[day]??0)+(e.kind==='exam'?e.result.picks.filter(n=>n>=0).length+1:1);
    if(e.kind==='answer') record(e.q,e.pick,e.at,day);
    if(e.kind==='card') {
      cards[e.word]=schedule(cards[e.word],e.good,e.at);
      if(e.good) grant('card:'+e.word,4,day);
    }
    if(e.kind==='lesson') {completed.add(e.lesson);grant('lesson:'+e.lesson,20,day);}
    if(e.kind==='writing'||e.kind==='speaking') {drafts[e.kind+e.unit]=e.text;grant(e.kind+e.unit,15,day);}
    if(e.kind==='exam') {
      exams.push(e);
      ceFR=promote(ceFR,e.result);
      e.result.ids.forEach((id,i)=>record(id,e.result.picks[i]??-1,e.at,day));
    }
  }
  const offset=activity[todayKey(now)]?0:1;
  let streak=0;
  while(activity[pastDay(streak+offset,now)]) streak++;
  const mistakes=Object.keys(mistakeHistory)
    .filter(id=>reviewStatus(mistakeHistory[id],relatedQuestions(questionById[id],reviewCandidates).length>0)!=='mastered')
    .sort((a,b)=>mistakeHistory[a].due-mistakeHistory[b].due);
  const weak=skills.filter(key=>skillsStats[key].total>=3)
    .sort((a,b)=>skillsStats[a].right/skillsStats[a].total-skillsStats[b].right/skillsStats[b].total);
  const days=Array.from({length:7},(_,i)=>{
    const key=pastDay(6-i,now);
    return {key,xp:xpByDay[key]??0,count:activity[key]??0};
  });
  const correct=skills.reduce((sum,x)=>sum+skillsStats[x].right,0);
  const attempts=skills.reduce((sum,x)=>sum+skillsStats[x].total,0);
  const studied=Object.keys(activity).length;
  const weekActions=days.reduce((sum,x)=>sum+x.count,0);
  return {xp,ceFR,rank:rank(xp),goal,activity,days,correct,attempts,stats,cards,completed,exams,streak,mistakes,weak,skillsStats,
    drafts,reading,savedReadingWords,wordContexts,mistakeHistory,paths,dialogues,favorites,libraryWriting,studied,weekActions,today:activity[todayKey(now)]??0,
    badges:[completed.size>0,streak>=3,Object.values(cards).filter(card=>card.box>=3).length>=10,ceFR!=='B1']};
}
export type Progress = ReturnType<typeof derive>;
export const dueWords=(progress:Progress,level:Level,now=Date.now())=>
  vocabulary.filter(word=>word.level===level && progress.cards[word.id]?.due<=now)
    .sort((a,b)=>progress.cards[a.id].due-progress.cards[b.id].due);

export function adaptive(progress:Progress, skill?:Skill, useLevel?:Level, count=10,now=Date.now()) {
  const base=useLevel??progress.ceFR;
  const lead=nextLevel(base);
  const overall=progress.attempts?progress.correct/progress.attempts:0;
  const bump=!useLevel && !!lead && progress.attempts>=12 && overall>=.83;
  const pool=practiceQuestions.filter(q=>(q.level===base || (bump&&q.level===lead)) && (!skill || q.skill===skill));
  const score=(q:Question)=>{
    const state=progress.stats[q.id];
    const due=state ? (now-state.last)/DAY>=Math.min(14,2**state.run) : false;
    const weakBonus=progress.weak[0]===q.skill?8:0;
    return (state?.open?100:!state?50:due?30:0)+weakBonus;
  };
  const sorted=pool.filter(q=>{
    const stat=progress.stats[q.id];
    return !stat || stat.open || now-stat.last>=Math.min(14,2**stat.run)*DAY;
  }).sort((a,b)=>score(b)-score(a) || ((a.skill==='reading'||a.skill==='listening')?1:0)-((b.skill==='reading'||b.skill==='listening')?1:0));
  if(!bump) return sorted.slice(0,count);
  const harder=sorted.filter(q=>q.level===lead).slice(0,Math.max(1,Math.floor(count/3)));
  return [...sorted.filter(q=>q.level===base).slice(0,count-harder.length),...harder];
}

export function nextLesson(progress:Progress) {
  return lessons.find(lesson=>lesson.level===progress.ceFR&&!progress.completed.has(lesson.id));
}

export function chooseExam(mode:ExamMode,level:Level,variant=0) {
  if(mode==='placement')return diagnosticQuestions[level][variant%diagnosticQuestions[level].length];
  const available=practiceQuestions.filter(q=>q.level===level);
  const perSkill=(skill:Skill,total:number)=>{
    const pool=available.filter(q=>q.skill===skill);
    const offset=variant*total%pool.length;
    return [...pool.slice(offset),...pool.slice(0,offset)].slice(0,total);
  };
  if(mode==='step') return [...perSkill('reading',12),...perSkill('listening',6),...perSkill('grammar',9),...perSkill('vocabulary',3)];
  if(mode==='ielts') return [...perSkill('listening',8),...perSkill('reading',8)];
  if(mode==='promotion') return skills.flatMap(skill=>perSkill(skill,5));
  return skills.flatMap(skill=>perSkill(skill,6));
}

export function placementDecision(tiers:Result[]):{level:Level;pass:boolean} {
  let level:Level='B1';
  let pass=false;
  for(const result of tiers) {
    const score=examScore(result);
    if(score.right<6 || skills.some(skill=>score.bySkill[skill].right<1)) break;
    pass=true;
    level=result.level;
  }
  return {level,pass};
}

export const practicalUnits=(level:Level)=>units.filter(unit=>unit.level===level);
