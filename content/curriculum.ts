import {units} from './units';
import {lexicon} from './lexicon';
import {contexts} from './contexts';
import {knowledgeQuestions} from './knowledge/catalog';
import {storyQuestions} from './stories';
import {buildReviewVariations} from './review-variations';
import type {Item, Question, Skill, Unit} from './types';

export {units};
export const vocabulary = units.flatMap((unit,index) => lexicon[index].split('|').map((entry,i)=>{
  const [word,meaning] = entry.split('=');
  return {id:unit.id+'-v'+(i+1),level:unit.level,topic:unit.title,unit:unit.id,word,meaning};
}));
export type Word = typeof vocabulary[number];

function question(unit:Unit,skill:Skill,item:Item,i:number):Question {
  const [prompt,correct,first,second,why]=item;
  const answer=(i+Number(unit.id.split('-')[1])+skill.length)%3;
  const options=[first,second];
  options.splice(answer,0,correct);
  return {id:unit.id+'-'+skill+'-'+(i+1),level:unit.level,skill,topic:skill==='grammar'?unit.grammar:unit.title,source:unit.id,prompt,options,answer,why,concept:skill==='vocabulary'?/معنى «([^»]+)»/.exec(why)?.[1].toLowerCase():undefined};
}
const meaningReason=(word:Word)=>`معنى «${word.word}» في سياق هذه الوحدة هو «${word.meaning}».`;
function vocabItems(unit:Unit,index:number):Item[] {
  const words=vocabulary.filter(word=>word.unit===unit.id);
  const order=[0,2,5,8,11,13,17,22];
  const recognition:Item[]=order.map((wordIndex,i)=>{
    const a=words[wordIndex], b=words[(wordIndex+1)%words.length], c=words[(wordIndex+3)%words.length];
    return i%2===0
      ? [`Choose the best meaning of “${a.word}” in the context of ${unit.title.toLowerCase()}.`,a.meaning,b.meaning,c.meaning,meaningReason(a)]
      : [`Which expression matches «${a.meaning}» in this unit?`,a.word,b.word,c.word,meaningReason(a)];
  });
  return [...recognition,...contexts[index].split('\n').map((line):Item=>{
    const [key,prompt,first,second]=line.split('|');
    const word=words.find(item=>item.word.toLowerCase()===key.toLowerCase());
    if(!word) throw new Error(`Missing word "${key}" in ${unit.id}`);
    return [prompt,key,first,second,meaningReason(word)];
  })];
}
export const questions=units.flatMap((unit,index)=>[
  ...unit.grammarItems.map((item,i)=>question(unit,'grammar',item,i)),
  ...unit.readingItems.map((item,i)=>question(unit,'reading',item,i)),
  ...unit.listeningItems.map((item,i)=>question(unit,'listening',item,i)),
  ...vocabItems(unit,index).map((item,i)=>question(unit,'vocabulary',item,i)),
]);
// Keep original answer keys addressable so old attempts still calculate correctly.
export const questionById=Object.fromEntries([...questions,...storyQuestions,...knowledgeQuestions].map(item=>[item.id,item]));
const variations=buildReviewVariations(questionById);
for(const q of variations)questionById[q.id]=q;
const weakGrammar=new Set(['b2-1-grammar-1']);
const active=questions.filter(q=>!weakGrammar.has(q.id)&&!(/Choose the best meaning of|Which expression matches/.test(q.prompt)));
const skillOrder=['grammar','vocabulary','reading','listening'] as const;
const diagnosticIds=new Set<string>();
export const diagnosticQuestions=Object.fromEntries((['B1','B2','C1'] as const).map(level=>[level,
  [0,1].map(form=>skillOrder.flatMap((skill,index)=>{
    const sources=units.filter(unit=>unit.level===level);
    return [sources[index*2],sources[index*2+1]].map(unit=>{
      const item=active.filter(q=>q.source===unit.id&&q.skill===skill)[form];
      diagnosticIds.add(item.id);
      return item;
    });
  })),
])) as Record<import('./types').Level,Question[][]>;
export const practiceQuestions=active.filter(q=>!diagnosticIds.has(q.id));
export const reviewCandidates=[...practiceQuestions,...variations];
export const questionsFor=(source:string,skill:Skill)=>practiceQuestions.filter(q=>q.source===source&&q.skill===skill);

export const unitById=Object.fromEntries(units.map(item=>[item.id,item]));
export const lessons=units.flatMap(unit=>[
  {id:unit.id+'-grammar',level:unit.level,unit:unit.id,kind:'grammar' as const,title:unit.grammar},
  {id:unit.id+'-communication',level:unit.level,unit:unit.id,kind:'communication' as const,title:unit.title},
]);
