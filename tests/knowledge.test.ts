import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync,statSync} from 'node:fs';
import {countEnglishWords,knowledgeCards,knowledgeItems,readingRates} from '../content/knowledge/catalog';
import {questionById} from '../content/curriculum';
import type {KnowledgeEntry} from '../content/knowledge/schema';
import {derive,type Entry} from '../lib/learning';
import {pack,unpack,validEntry} from '../lib/persistence';

test('the catalog contains complete ten-title batches with actual reading times and distinct media',()=>{
  assert.ok(knowledgeItems.length>=10&&knowledgeItems.length%10===0);
  assert.equal(new Set(knowledgeItems.map(item=>item.id)).size,knowledgeItems.length);
  assert.equal(new Set(knowledgeItems.map(item=>item.cover)).size,knowledgeItems.length);
  for(const item of knowledgeItems){
    const entry=JSON.parse(readFileSync('public/knowledge/entries/'+item.id+'.json','utf8')) as KnowledgeEntry;
    const words=entry.chaptersData.reduce((count,chapter)=>count+chapter.paragraphs.reduce((n,p)=>n+countEnglishWords(p),0),0);
    assert.equal(item.words,words);
    assert.equal(item.minutes,Math.ceil(words/readingRates[item.level]));
    assert.ok(item.minutes>=10&&item.minutes<=90);
    assert.ok(entry.kind==='fiction'||entry.sources.length>=2);
    assert.ok(entry.glosses.length>=12&&entry.recall.length>=2&&entry.questionIds.length>=4);
    assert.ok(entry.speaking.length>=2&&entry.summary.checklist.length>=3);
    assert.equal(entry.listening.transcript,entry.chaptersData[entry.listening.chapter].paragraphs.join('\n\n'));
    assert.ok(statSync('public'+item.cover).size>25_000);
    for(let i=1;i<=item.chapters;i++)for(const accent of ['us','gb']){
      assert.ok(statSync('public/knowledge/audio/'+item.id+'-c'+i+'-'+accent+'.mp3').size>20_000);
    }
  }
});

test('reading, favorites and reviews coexist with V5 event logs',()=>{
  const item=knowledgeItems[0];
  const card=Object.values(knowledgeCards).find(value=>value.storyId===item.id)!;
  const question=Object.values(questionById).find(value=>value.source===item.id)!;
  const events:Entry[]=[
    {id:'old',at:1,kind:'story-position',story:'ibn-battuta',sentence:8},
    {id:'new-page',at:2,kind:'story-position',story:item.id,sentence:2},
    {id:'favorite',at:3,kind:'library-favorite',story:item.id,saved:true},
    {id:'word',at:4,kind:'story-word',word:card.id,sentence:card.sentenceId,saved:true},
    {id:'summary',at:5,kind:'library-writing',story:item.id,task:'summary',text:'A summary written by the learner.'},
    {id:'incorrect',at:6,kind:'answer',q:question.id,pick:(question.answer+1)%3},
  ];
  assert.ok(events.every(validEntry));
  const result=derive(unpack(pack(events)),7);
  assert.equal(result.reading['ibn-battuta'].sentence,8);
  assert.equal(result.reading[item.id].sentence,2);
  assert.ok(result.favorites.has(item.id));
  assert.ok(result.savedReadingWords.has(card.id));
  assert.equal(result.wordContexts[card.id],card.sentenceId);
  assert.equal(result.mistakeHistory[question.id].failures,1);
  assert.ok(result.libraryWriting[item.id+':summary']);
});
