import assert from 'node:assert/strict';
import {test} from 'node:test';
import {lessons,questionById,questions,practiceQuestions,vocabulary} from '../content/curriculum';
import type {Level} from '../content/types';
import {adaptive,chooseExam,derive,dueWords,examScore,merge,placementDecision,promote,rank,todayKey,type ActiveExamMode,type Entry,type History,type NewEntry,type Result} from '../lib/learning';
import {historyKey,pack,unpack,validEntry} from '../lib/persistence';
import {countWords,reviewWriting} from '../lib/writing';

const now=new Date(2026,11,8,12).getTime();
let serial=0;
const entry=(data:NewEntry,at=now):Entry=>({...data,at,id:'event-'+(++serial)} as Entry);
const fact=(level:Level,mode:ActiveExamMode='promotion'):Result=>{
  const items=chooseExam(mode,level);
  return {mode,level,ids:items.map(x=>x.id),picks:items.map(x=>x.answer),productive:true,minutes:20};
};

test('XP is awarded once per item and caps its separate rank at 100',()=>{
  const question=questions[0],answer={kind:'answer' as const,q:question.id,pick:question.answer};
  const log:History=[entry(answer),entry(answer),entry({kind:'lesson',lesson:lessons[0].id}),entry({kind:'lesson',lesson:lessons[0].id}),
    entry({kind:'writing',unit:'b1-1',text:'An actual sample response.'}),entry({kind:'writing',unit:'b1-1',text:'Updated response.'})];
  const progress=derive(log,now);
  assert.equal(progress.xp,45);
  assert.equal(progress.completed.size,1);
  assert.equal(progress.drafts['writingb1-1'],'Updated response.');
  assert.equal(progress.ceFR,'B1');
  assert.equal(rank(0),1);assert.equal(rank(100),2);assert.equal(rank(25_000),100);
});

test('wrong answers remain scheduled after an immediate correct retry and count subsequent misses',()=>{
  const q=questions[0];
  const bad=entry({kind:'answer',q:q.id,pick:(q.answer+1)%3});
  const good=entry({kind:'answer',q:q.id,pick:q.answer},now+1);
  assert.deepEqual(derive([bad],now).mistakes,[q.id]);
  assert.deepEqual(derive([bad,good],now).mistakes,[q.id]);
  assert.equal(derive([bad,good],now).mistakeHistory[q.id].box,1);
  assert.deepEqual(derive([bad,good,entry({kind:'answer',q:q.id,pick:(q.answer+1)%3},now+2)],now).mistakes,[q.id]);
});

test('adaptive sessions favour unresolved mistakes and skip recently mastered questions',()=>{
  const [a,b]=practiceQuestions.filter(item=>item.level==='B1'&&item.skill==='grammar');
  const events=[entry({kind:'answer',q:a.id,pick:a.answer}),entry({kind:'answer',q:b.id,pick:(b.answer+1)%3})];
  const session=adaptive(derive(events,now),'grammar',undefined,6,now);
  assert.equal(session[0].id,b.id);assert.ok(!session.some(x=>x.id===a.id));
});

test('strong sustained performance offers harder content without moving the learner track',()=>{
  const events=questions.filter(q=>q.level==='B1').slice(0,15)
    .map(q=>entry({kind:'answer',q:q.id,pick:q.answer}));
  const progress=derive(events,now);
  const session=adaptive(progress,undefined,undefined,9,now);
  assert.ok(session.some(x=>x.level==='B2'));
  assert.equal(progress.ceFR,'B1');
  assert.ok(adaptive(progress,undefined,'B1',9,now).every(x=>x.level==='B1'));
});

test('card recall extends the due interval; failed recall schedules a short delay',()=>{
  const word=vocabulary[0];
  const recalled=entry({kind:'card',word:word.id,good:true});
  const state=derive([recalled],now);
  assert.equal(state.cards[word.id].box,1);
  assert.equal(state.xp,4);
  assert.equal(dueWords(state,'B1',now).length,0);
  assert.equal(dueWords(state,'B1',now+86_400_000).length,1);
  const missed=derive([recalled,entry({kind:'card',word:word.id,good:false},now+100)],now);
  assert.equal(missed.cards[word.id].box,0);
  assert.ok(missed.cards[word.id].due<now+660_000);
});

test('goal and streak use actual dates and a preference edit contributes no study activity',()=>{
  const q=questions[0];
  const yesterday=now-86_400_000;
  const attempted={kind:'answer' as const,q:q.id,pick:q.answer};
  const progress=derive([entry(attempted,yesterday),entry(attempted,yesterday-86_400_000),entry({kind:'goal',goal:19})],now);
  assert.equal(progress.goal,19);assert.equal(progress.streak,2);assert.equal(progress.today,0);assert.equal(progress.weekActions,2);
  assert.equal(progress.days.at(-1)?.key,todayKey(now));
});

test('promotion separates placement and XP, checks productive review and each skill threshold',()=>{
  const b2=fact('B2');
  assert.equal(promote('B1',b2),'B2');
  assert.equal(promote('B1',{...b2,mode:'placement'}),'B1');
  assert.equal(promote('B1',{...b2,productive:false}),'B1');
  assert.equal(promote('B1',fact('C1')),'B1');
  const uneven={...b2,picks:b2.picks.map((x,i)=>i<3?(x+1)%3:x)};
  assert.equal(examScore(uneven).percent,85);
  assert.equal(promote('B1',uneven),'B1');
  const duplicate={...b2,ids:b2.ids.map(()=>b2.ids[0]),picks:b2.ids.map(()=>b2.picks[0])};
  assert.equal(promote('B1',duplicate),'B1');
  assert.equal(derive([entry({kind:'exam',result:b2}),entry({kind:'exam',result:fact('C1')},now+100)],now).ceFR,'C1');
});

test('placement score is progressively determined with two questions per skill',()=>{
  const b1=fact('B1','placement'),b2=fact('B2','placement'),c1=fact('C1','placement');
  assert.deepEqual(placementDecision([b1,b2,c1]),{level:'C1',pass:true});
  assert.deepEqual(placementDecision([b1,{...b2,picks:b2.picks.map(()=>-1)}]),{level:'B1',pass:true});
  assert.deepEqual(placementDecision([{...b1,picks:b1.picks.map((choice,i)=>i<2?-1:choice)}]),{level:'B1',pass:false});
});

test('exam answers enter the skill ledger and missed items remain in the queue',()=>{
  const result=fact('B1','comprehensive');
  result.picks[0]=-1;
  result.picks[1]=(questionById[result.ids[1]].answer+1)%3;
  const progress=derive([entry({kind:'exam',result})],now);
  assert.equal(progress.attempts,23);assert.equal(progress.correct,22);
  assert.deepEqual(progress.mistakes,[result.ids[1]]);
});

test('versioned local backups roundtrip and replay without duplicate XP',()=>{
  const e=entry({kind:'goal',goal:12});
  const q=questions[0];
  const e2=entry({kind:'answer',q:q.id,pick:q.answer});
  const fromAnotherDevice=unpack(pack([e,e2]));
  assert.equal(fromAnotherDevice.length,2);
  assert.equal(derive(merge([e],[e2],fromAnotherDevice),now).xp,10);
  assert.equal(historyKey('another'), 'english-academy-v1:another');
  assert.notEqual(historyKey(),historyKey('another'));
  assert.throws(()=>unpack('broken'));
  assert.throws(()=>unpack(JSON.stringify({version:2,events:[e]})));
  assert.ok(!validEntry({...e,goal:999}));
  assert.ok(!validEntry({...e2,pick:12}));
});

test('writing checks flag real patterns and provide no purported proficiency grade',()=>{
  const notes=reviewWriting('i has advices. I am agree and you should to help');
  assert.ok(notes.some(x=>x.replacement==='advice'));
  assert.ok(notes.some(x=>x.replacement==='I agree'));
  assert.ok(notes.some(x=>x.replacement==='should'));
  assert.equal(countWords("I would've gone."),3);
  assert.equal(reviewWriting('I have some advice.').length,0);
});
