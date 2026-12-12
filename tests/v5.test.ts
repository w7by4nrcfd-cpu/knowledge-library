import test from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {chooseExam,derive,type Entry} from '../lib/learning';
import {pack,unpack,validEntry} from '../lib/persistence';
import {cardStatus,dayMs,relatedQuestions,reviewStatus,schedule} from '../lib/review';
import {questionById,reviewCandidates} from '../content/curriculum';
import {readingTokens,storyCards,storyWord} from '../content/story-glossary';
import {stories,storyById} from '../content/stories';
import {contextualEntries} from '../content/reading-context';
import {storyActivities} from '../content/story-activities';
import {savedStoryCards} from '../lib/reading';
import {levels} from '../content/types';
import britishCues from '../content/narration-cues-gb.json';

const now=1_850_000_000_000;

test('diagnostics rotate between dedicated questions from eight units per level',()=>{
  for(const level of levels){
    const forms=[0,1].map(variant=>chooseExam('placement',level,variant));
    for(const form of forms)assert.equal(new Set(form.map(q=>q.source)).size,8);
    assert.equal(new Set(forms.flat().map(q=>q.id)).size,16);
    const ids=new Set(forms.flat().map(q=>q.id));
    for(const mode of ['comprehensive','step','ielts','promotion'] as const)
      for(let variant=0;variant<16;variant++)assert.ok(chooseExam(mode,level,variant).every(q=>!ids.has(q.id)));
  }
});

test('early retries do not advance mastery; a concept variation can advance it across days',()=>{
  const original=questionById['ibn-battuta-q1'];
  const other=relatedQuestions(original,reviewCandidates).find(q=>q.parallelTo===original.id)!;
  const miss:Entry={id:'miss',at:now,kind:'answer',q:original.id,pick:(original.answer+1)%3};
  const entries:Entry[]=[miss,...[0,1000,dayMs,4*dayMs].map((offset,i)=>({
    id:'retry-'+i,at:now+offset,kind:'mistake-review' as const,q:original.id,variant:other.id,pick:other.answer,
  }))];
  assert.ok(entries.every(validEntry));
  assert.equal(derive(entries.slice(0,3),now+1000).mistakeHistory[original.id].box,1);
  const current=derive(unpack(pack(entries)),now+4*dayMs).mistakeHistory[original.id];
  assert.equal(current.box,3);
  assert.equal(current.failures,1);
  assert.equal(current.first,now);
  assert.equal(current.varied,true);
  assert.equal(reviewStatus(current,true),'mastered');
  const first=schedule(undefined,true,now);
  assert.equal(cardStatus(first),'learning');
  assert.equal(schedule(first,true,now+1).box,1);
});

test('V4 IDs, assessment picks and original saved-sentence context survive backup merge',()=>{
  const savedId='reading:ibn-battuta:account';
  const story=storyById['ibn-battuta'];
  assert.match(storyCards[savedId].meaning,/رواي/);
  const events:Entry[]=[
    {id:'v4-a',at:now,kind:'answer',q:'b1-1-vocabulary-1',pick:0},
    {id:'v4-b',at:now+1,kind:'story-word',word:savedId,saved:true},
    {id:'v4-c',at:now+2,kind:'story-position',story:story.id,sentence:24},
    {id:'v4-d',at:now+3,kind:'exam',result:{mode:'comprehensive',level:'B1',ids:['b1-1-vocabulary-1'],picks:[0],productive:false,minutes:2}},
    {id:'v5-a',at:now+4,kind:'story-word',word:savedId,saved:true,sentence:story.sentences[36].id},
    {id:'v5-b',at:now+5,kind:'path-step',source:story.id,step:'read'},
    {id:'v5-c',at:now+6,kind:'path-dialogue',source:story.id,text:'A travel account describes the writer’s observations.'},
  ];
  const restored=derive(unpack(pack([...events,...events])),now+7);
  assert.equal(restored.reading[story.id].sentence,24);
  assert.equal(restored.exams.length,1);
  assert.equal(restored.paths[story.id].read,now+5);
  assert.equal(savedStoryCards(restored,now+7).cards[0].example,story.sentences[36].english);
  assert.ok(!validEntry({...events[4],sentence:'ada-lovelace-s1'}));
});

test('editorial expressions and each story learning path resolve to real source sentences and audio',()=>{
  for(const story of stories){
    const activity=storyActivities[story.id];
    assert.equal(activity.conversation.choices.length,2);
    assert.notEqual(activity.conversation.choices[0].reply,activity.conversation.choices[1].reply);
    for(const [line,word] of activity.focus){
      const sentence=story.sentences[line-1];
      assert.ok(readingTokens(sentence.english).some(token=>storyWord(sentence,token.index)?.term===word),story.id+': '+word);
    }
    for(let i=1;i<=(story.biography?.chapters.length??1);i++){
      const track='audio/gb/stories/'+story.id+'-'+i+'.mp3';
      assert.ok(statSync('public/'+track).size>20_000);
      assert.ok(britishCues[track as keyof typeof britishCues].length>0);
    }
    if(story.coverImage)assert.ok(statSync('public'+story.coverImage).size>10_000);
  }
  const all=stories.flatMap(story=>story.sentences);
  for(const [sentenceId,items] of Object.entries(contextualEntries)){
    const sentence=all.find(row=>row.id===sentenceId)!;
    for(const item of items)assert.ok(readingTokens(sentence.english).some(token=>storyWord(sentence,token.index)?.meaning===item.meaning),sentenceId+': '+item.term);
  }
});
