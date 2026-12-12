import {questionById,lessons,unitById,vocabulary,reviewCandidates} from '../content/curriculum';
import {storyById} from '../content/stories';
import {storyCards} from '../content/story-glossary';
import {knowledgeById,knowledgeCards} from '../content/knowledge/catalog';
import {levels} from '../content/types';
import {merge,type Entry,type History} from './learning';
import {isPathStage} from './path';
import {relatedQuestions} from './review';
const validSource=(source:string)=>Object.hasOwn(storyById,source)||Object.hasOwn(unitById,source)||Object.hasOwn(knowledgeById,source);

const lessonIds=new Set(lessons.map(x=>x.id));
const wordIds=new Set(vocabulary.map(x=>x.id));
export function validEntry(value:unknown):value is Entry {
  if(!value || typeof value!=='object') return false;
  const e=value as Entry;
  if(typeof e.id!=='string'||!e.id||e.id.length>100||!Number.isFinite(e.at)||e.at<0) return false;
  if(e.kind==='goal') return Number.isInteger(e.goal)&&e.goal>=3&&e.goal<=50;
  if(e.kind==='answer') return !!questionById[e.q]&&Number.isInteger(e.pick)&&e.pick>=0&&e.pick<questionById[e.q].options.length;
  if(e.kind==='library-favorite')return (Object.hasOwn(knowledgeById,e.story)||Object.hasOwn(storyById,e.story))&&typeof e.saved==='boolean';
  if(e.kind==='library-writing')return Object.hasOwn(knowledgeById,e.story)&&['summary','listen','recall'].includes(e.task)&&
    typeof e.text==='string'&&e.text.length<=6000&&!!e.text.trim();
  if(e.kind==='path-step') return validSource(e.source)&&isPathStage(e.step);
  if(e.kind==='path-dialogue') return validSource(e.source)&&typeof e.text==='string'&&e.text.length<=6000&&!!e.text.trim();
  if(e.kind==='mistake-review') {
    if(!Object.hasOwn(questionById,e.q)||!Object.hasOwn(questionById,e.variant))return false;
    const candidate=questionById[e.variant];
    return Number.isInteger(e.pick)&&e.pick>=0&&e.pick<candidate.options.length&&
      (e.q===e.variant||relatedQuestions(questionById[e.q],reviewCandidates).some(q=>q.id===e.variant));
  }
  if(e.kind==='card') return (wordIds.has(e.word)||Object.hasOwn(storyCards,e.word)||Object.hasOwn(knowledgeCards,e.word))&&typeof e.good==='boolean';
  if(e.kind==='story-word'&&Object.hasOwn(knowledgeCards,e.word)) return typeof e.saved==='boolean'&&
    (e.sentence===undefined||e.sentence===knowledgeCards[e.word].sentenceId);
  if(e.kind==='story-word') return Object.hasOwn(storyCards,e.word)&&typeof e.saved==='boolean'&&
    (e.sentence===undefined||storyById[storyCards[e.word].storyId].sentences.some(sentence=>sentence.id===e.sentence));
  if(e.kind==='story-finished') return Object.hasOwn(storyById,e.story)||Object.hasOwn(knowledgeById,e.story);
  if(e.kind==='story-position') return Number.isInteger(e.sentence)&&e.sentence>=0&&(
    (Object.hasOwn(storyById,e.story)&&e.sentence<storyById[e.story].sentences.length)||
    (Object.hasOwn(knowledgeById,e.story)&&e.sentence<knowledgeById[e.story].paragraphs));
  if(e.kind==='lesson') return lessonIds.has(e.lesson);
  if(e.kind==='writing'||e.kind==='speaking') return !!unitById[e.unit]&&typeof e.text==='string'&&e.text.length<=6000&&!!e.text.trim();
  if(e.kind!=='exam') return false;
  const r=e.result;
  return !!r&&['placement','step','ielts','promotion','comprehensive'].includes(r.mode)&&levels.includes(r.level)&&
    Array.isArray(r.ids)&&r.ids.length>0&&r.ids.length<=40&&new Set(r.ids).size===r.ids.length&&
    Array.isArray(r.picks)&&r.picks.length===r.ids.length&&r.ids.every((id,i)=>!!questionById[id]&&
      Number.isInteger(r.picks[i])&&r.picks[i]>=-1&&r.picks[i]<questionById[id].options.length)&&
    typeof r.productive==='boolean'&&Number.isFinite(r.minutes)&&r.minutes>=0;
}
export function unpack(raw:string|null) {
  if(!raw) return [];
  const data=JSON.parse(raw);
  if(data?.version!==1||!Array.isArray(data.events)||!data.events.every(validEntry)) throw new Error('Invalid academy backup');
  return merge(data.events);
}
export const pack=(events:History)=>JSON.stringify({version:1,events});
export const historyKey=(id?:string)=>'english-academy-v1:'+ (id??'guest');
