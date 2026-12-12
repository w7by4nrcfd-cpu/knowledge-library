import assert from 'node:assert/strict';
import {test} from 'node:test';
import {statSync} from 'node:fs';
import {lessons,questions,questionById,units,vocabulary} from '../content/curriculum';
import {levels} from '../content/types';
import {chooseExam,skills,type ExamMode} from '../lib/learning';

test('requested curriculum counts, no duplicate headwords, IDs or question stems',()=>{
  assert.ok(lessons.length>=60);
  assert.ok(questions.length>=600);
  assert.ok(vocabulary.length>=1000);
  assert.ok(units.length>=30);
  assert.equal(new Set(vocabulary.map(x=>x.word.toLowerCase())).size,vocabulary.length);
  assert.equal(new Set(questions.map(x=>x.id)).size,questions.length);
  assert.equal(new Set(questions.map(x=>x.prompt.toLowerCase())).size,questions.length);
  assert.equal(new Set(lessons.map(x=>x.id)).size,lessons.length);
  for(const level of levels) {
    assert.ok(lessons.filter(x=>x.level===level).length>=20);
    assert.ok(units.filter(x=>x.level===level).length>=10);
    assert.ok(vocabulary.filter(x=>x.level===level).length>=330);
    assert.ok(questions.filter(x=>x.level===level).length>=200);
  }
});

test('all answers have a single keyed option and Arabic rationale with a valid unit',()=>{
  for(const item of questions) {
    assert.equal(new Set(item.options.map(x=>x.trim().toLowerCase())).size,3,item.id);
    assert.ok(item.options.every(x=>x.trim()),item.id);
    assert.ok(Number.isInteger(item.answer)&&item.answer>=0&&item.answer<item.options.length,item.id);
    assert.match(item.why,/\p{Script=Arabic}/u,item.id);
    const unit=units.find(x=>x.id===item.source);
    assert.ok(unit&&unit.level===item.level,item.id);
    if(item.skill==='reading') assert.ok(unit?.reading.includes('.'),item.id);
    if(item.skill==='listening') assert.ok(unit?.listening.includes('.'),item.id);
  }
  for(const word of vocabulary) assert.match(word.meaning,/\p{Script=Arabic}/u,word.id);
});

test('editorial answer fixtures across CEFR and all four automatically marked skills',()=>{
  const expected:Record<string,string>={
    'b1-1-grammar-1':'am helping','b1-2-grammar-1':'was waiting','b1-3-grammar-1':'replaced','b1-4-grammar-2':'is going to',
    'b1-5-grammar-1':'do not have to','b1-6-grammar-1':'is','b1-7-grammar-2':'fewer',
    'b1-8-grammar-3':'The cable I bought is too short.','b1-9-grammar-4':'are being carried','b1-10-grammar-2':'to take',
    'b1-11-grammar-3':'as','b1-1-reading-1':'To see whether the problem was limited to one place',
    'b1-4-listening-1':'With a code for a side door','b1-3-vocabulary-9':'receipt',
    'b2-1-grammar-1':'must have','b2-2-grammar-2':'would be working','b2-3-grammar-1':'changing','b2-4-grammar-2':'Although',
    'b2-5-grammar-3':'The rooms, which close at six, need new locks.','b2-6-grammar-4':'will be giving',
    'b2-7-grammar-1':'The change may have contributed to the decline.','b2-8-grammar-2':'to inspect',
    'b2-9-grammar-3':'Written','b2-10-grammar-1':'so that',
    'b2-1-reading-1':'Older unresolved issues were re-registered as new tickets',
    'b2-3-listening-2':'The group','b2-9-vocabulary-10':'response rate',
    'c1-1-grammar-2':'did we understand','c1-2-grammar-3':'It was in June that the rules changed.',
    'c1-3-grammar-1':'The director’s rejection of the estimate surprised the team.','c1-4-grammar-3':'even if',
    'c1-5-grammar-1':'as','c1-6-grammar-1':'alleges','c1-7-grammar-3':'Answering is optional.',
    'c1-8-grammar-1':'The increase in wind','c1-9-grammar-1':'Had it not been for','c1-10-grammar-2':'be',
    'c1-2-reading-2':'Using a consistent definition across the periods compared',
    'c1-3-listening-2':'Whether the office had sound grounds to withhold the data','c1-10-vocabulary-9':'quorum',
  };
  for(const [id,value] of Object.entries(expected)) assert.equal(questionById[id].options[questionById[id].answer],value,id);
});

test('original productive prompts and prerecorded listening assets for every unit',()=>{
  for(const key of ['reading','listening','writing','speaking','model'] as const) {
    assert.equal(new Set(units.map(unit=>unit[key])).size,units.length);
    assert.ok(units.every(unit=>unit[key].length>=55),key);
  }
  for(const unit of units) assert.ok(statSync('public/audio/'+unit.id+'.mp3').size>45_000);
});

test('exam forms have duration-appropriate content, skill coverage and rotating forms',()=>{
  const expect:Record<ExamMode,number>={placement:8,step:30,ielts:16,promotion:20,comprehensive:24};
  for(const level of levels) for(const [name,size] of Object.entries(expect)) {
    const mode=name as ExamMode;
    const form=chooseExam(mode,level);
    assert.equal(form.length,size);
    assert.equal(new Set(form.map(x=>x.id)).size,size);
    assert.ok(form.every(x=>x.level===level));
    assert.notDeepEqual(form.map(x=>x.id),chooseExam(mode,level,1).map(x=>x.id));
    assert.ok((mode==='ielts'?['reading','listening']:skills).every(skill=>form.some(x=>x.skill===skill)));
  }
});
