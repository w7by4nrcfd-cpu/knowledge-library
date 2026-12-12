import {statSync} from 'node:fs';
import narration from '../content/narration-cues.json';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {historicalStories,shortStories as stories} from '../content/stories';
import {readingMinutes,readingTokens,readingWordCount,storyCards,storyWord} from '../content/story-glossary';
import {questionById} from '../content/curriculum';
import {derive,merge,type Entry,type NewEntry} from '../lib/learning';
import {recommendStory,savedStoryCards,storyChapterIndex} from '../lib/reading';
import {pack,unpack,validEntry} from '../lib/persistence';
const time=Date.UTC(2026,11,8,10);
const event=(data:NewEntry,increment=0):Entry=>({...data,id:'reading-'+increment+'-'+data.kind,at:time+increment} as Entry);

test('all six stories have different covers, B1–C1 levels, translations and word-by-word coverage',()=>{
  assert.equal(stories.length,6);
  assert.equal(new Set(stories.map(story=>story.cover)).size,6);
  for(const story of stories) {
    assert.match(story.arabicTitle,/\p{Script=Arabic}/u);
    assert.ok(story.sentences.length>=12);
    assert.ok(readingWordCount(story)>150);
    assert.ok(Number.isInteger(readingMinutes(story))&&readingMinutes(story)>=2);
    for(const sentence of story.sentences) {
      assert.match(sentence.arabic,/\p{Script=Arabic}/u,sentence.id);
      const list=readingTokens(sentence.english);
      assert.equal(list.map(token=>token.text).join(''),sentence.english);
      for(const token of list.filter(token=>token.word)) {
        const word=storyWord(sentence,token.index);
        assert.ok(word,sentence.id+' '+token.word);
        assert.match(word.meaning,/\p{Script=Arabic}/u);
        assert.ok(Object.hasOwn(storyCards,word.id));
      }
    }
    assert.equal(story.questions.length,3);
    for(const q of story.questions) {
      assert.equal(questionById[q.id],q);
      assert.equal(new Set(q.options).size,3);
      assert.ok(q.options[q.answer]);
      assert.match(q.why,/\p{Script=Arabic}/u);
    }
  }
});

test('word lookups distinguish contextual meanings and account for multi-word expressions',()=>{
  const sun=stories[0].sentences[10];
  const off=readingTokens(sun.english).find(token=>token.word==='off')!;
  assert.equal(storyWord(sun,off.index)?.meaning,'خلع المعطف');
  const crow=stories[2].sentences[4];
  const note=readingTokens(crow.english).find(token=>token.word==='note')!;
  assert.equal(storyWord(crow,note.index)?.meaning,'نغمة موسيقية');
  const station=stories[4].sentences[2];
  const margin=readingTokens(station.english).find(token=>token.word==='margin')!;
  assert.equal(storyWord(station,margin.index)?.meaning,'هامش الصفحة');
});

test('reading position and saved words round-trip without inflating XP or undoing a completion',()=>{
  const story=stories[0],word=Object.values(storyCards)[0];
  const ledger=[
    event({kind:'story-position',story:story.id,sentence:4}),
    event({kind:'story-word',word:word.id,saved:true},1),
    event({kind:'story-finished',story:story.id},2),
    event({kind:'story-finished',story:story.id},3),
    event({kind:'story-position',story:story.id,sentence:1},4),
  ];
  assert.equal(unpack(pack(ledger)).length,ledger.length);
  const progress=derive(merge(ledger,unpack(pack(ledger))),time+5);
  assert.deepEqual(progress.reading[story.id],{sentence:1,furthest:4,finished:true,at:time+4});
  assert.equal(progress.xp,20);
  assert.equal(progress.today,1);
  assert.ok(progress.savedReadingWords.has(word.id));
  assert.notEqual(recommendStory(progress)?.story.id,story.id);
  assert.ok(!validEntry(event({kind:'story-position',story:story.id,sentence:999})));
});

test('recommendations resume an unfinished story and saved vocabulary uses the existing review schedule',()=>{
  const story=stories[3],word=Object.values(storyCards).find(word=>word.storyId===story.id)!;
  const initial=derive([],time);
  assert.equal(recommendStory(initial)?.story.level,'B1');
  const position=event({kind:'story-position',story:story.id,sentence:3});
  const saved=event({kind:'story-word',word:word.id,saved:true},1);
  const state=derive([position,saved],time+1);
  assert.equal(recommendStory(state)?.story.id,story.id);
  assert.equal(savedStoryCards(state,time+1).due.length,1);
  const recalled=event({kind:'card',word:word.id,good:true},2);
  assert.equal(savedStoryCards(derive([position,saved,recalled],time+2),time+2).due.length,0);
  const removed=event({kind:'story-word',word:word.id,saved:false},3);
  assert.equal(savedStoryCards(derive([position,saved,recalled,removed],time+3),time+3).cards.length,0);
});

test('story comprehension answers contribute to reading stats and the mistake queue',()=>{
  const item=stories[0].questions[0];
  const wrong=event({kind:'answer',q:item.id,pick:(item.answer+1)%3});
  const correct=event({kind:'answer',q:item.id,pick:item.answer},1);
  assert.equal(validEntry(wrong),true);
  assert.deepEqual(derive([wrong],time).mistakes,[item.id]);
  assert.equal(derive([wrong,correct],time+1).skillsStats.reading.right,1);
  assert.deepEqual(derive([wrong,correct],time+1).mistakes,[item.id]);
});

test('historical biographies meet the reading-time target, with bilingual chapters and source records',()=>{
  assert.deepEqual(historicalStories.map(story=>story.level),['B1','B2','C1']);
  for(const story of historicalStories) {
    assert.ok(readingMinutes(story)>=10&&readingMinutes(story)<=15,story.id);
    assert.ok(story.biography);
    const {chapters,sources}=story.biography;
    assert.equal(chapters.length,4);
    assert.ok(sources.length>=3);
    assert.ok(sources.every(source=>source.url.startsWith('https://')));
    assert.ok(chapters.filter(chapter=>chapter.figure).length>=2);
    let end=0;
    for(const [index,chapter] of chapters.entries()) {
      assert.equal(chapter.start,end);
      assert.ok(chapter.end>chapter.start+8);
      assert.equal(storyChapterIndex(story,chapter.end-1),index);
      assert.equal(chapter.questions.length,2);
      end=chapter.end;
    }
    assert.equal(end,story.sentences.length);
    assert.deepEqual(chapters.flatMap(chapter=>chapter.questions),story.questions);
    for(const sentence of story.sentences) {
      assert.match(sentence.arabic,/\p{Script=Arabic}/u,sentence.id);
      for(const token of readingTokens(sentence.english)) {
        if(!token.word)continue;
        assert.match(storyWord(sentence,token.index)?.meaning??'',/\p{Script=Arabic}/u,sentence.id+' '+token.word);
      }
    }
    for(const question of story.questions) assert.equal(questionById[question.id],question);
  }
});

test('historical chapter number can be restored from an exported sentence position',()=>{
  const story=historicalStories[0];
  const sentence=story.biography!.chapters[2].start+1;
  const progress=derive(unpack(pack([event({kind:'story-position',story:story.id,sentence})])),time);
  assert.equal(storyChapterIndex(story,progress.reading[story.id].furthest),2);
  assert.equal(progress.xp,0);
});

test('every story and chapter has a hosted recording and strictly ordered sentence cues',()=>{
  for(const story of [...stories,...historicalStories]) {
    const chapters=story.biography?.chapters??[{start:0,end:story.sentences.length}];
    for(const [index,chapter] of chapters.entries()) {
      const path=`audio/stories/${story.id}-${index+1}.mp3`;
      const starts=(narration as Record<string,number[]>)[path];
      assert.ok(statSync('public/'+path).size>20_000,path);
      assert.equal(starts.length,chapter.end-chapter.start,path);
      assert.equal(starts[0],0,path);
      assert.ok(starts.every((value,i)=>Number.isFinite(value)&&(i===0||value>starts[i-1])),path);
    }
  }
});
