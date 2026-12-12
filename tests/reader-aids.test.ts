import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {knowledgeItems} from '../content/knowledge/catalog';
import type {KnowledgeEntry} from '../content/knowledge/schema';
import {stories} from '../content/stories';
import {activeReaderWord,readerWords,timingWordCount,type ReaderAids,type WordCue} from '../lib/reader-aids';

function timing(key:string,text:string[]) {
  const {tokenCount,cues}=JSON.parse(readFileSync(`public/knowledge/timing/${key}.json`,'utf8')) as {tokenCount:number;cues:WordCue[]};
  assert.equal(tokenCount,text.reduce((count,line)=>count+timingWordCount(line),0),key);
  assert.ok(cues.length>=.90*tokenCount,key);
  for(const [i,[start,end,index]] of cues.entries()){
    const previous=cues[i-1];
    assert.ok(index>=0&&index<tokenCount&&start>=0&&end>start&&(!previous||(start>=previous[1]&&index>previous[2])),key);
  }
}

test('the speaking word follows time and seek, skipping pauses and unaligned words',()=>{
  const cues:WordCue[]=[[120,240,0],[310,560,1],[610,850,3]];
  assert.equal(activeReaderWord(cues,.11),-1);
  assert.equal(activeReaderWord(cues,.12),0);
  assert.equal(activeReaderWord(cues,.24),-1);
  assert.equal(activeReaderWord(cues,.63),3);
  assert.equal(activeReaderWord(cues,.31),1);
  assert.equal(activeReaderWord(cues,NaN),-1);
  assert.deepEqual(readerWords('Jean-François saw three cafés.').map(word=>[word.text,word.slots]),
    [['Jean-François',2],['saw',1],['three',1],['cafés',2]]);
});

test('every Knowledge Library sentence and word has Arabic help and both audio tracks match it',()=>{
  for(const item of knowledgeItems){
    const entry=JSON.parse(readFileSync(`public/knowledge/entries/${item.id}.json`,'utf8')) as KnowledgeEntry;
    const aids=JSON.parse(readFileSync(`public/knowledge/reader/${item.id}.json`,'utf8')) as ReaderAids;
    const flat=(text:string)=>text.replace(/\s+/g,'');
    assert.equal(aids.paragraphs.length,entry.chaptersData.length,item.id);
    for(const [chapter,paragraphs] of aids.paragraphs.entries()){
      assert.equal(paragraphs.length,entry.chaptersData[chapter].paragraphs.length,item.id);
      const english=[];
      for(const [index,paragraph] of paragraphs.entries()){
        assert.equal(flat(paragraph.map(line=>line[0]).join('')),flat(entry.chaptersData[chapter].paragraphs[index]),item.id);
        for(const [en,ar] of paragraph){
          assert.match(ar??'',/[\u0621-\u064a]/,`${item.id}: ${en}`);
          english.push(en);
          for(const word of readerWords(en))if(!/^\d/.test(word.text)){
            assert.match(aids.glossary[word.key]?.[0]??'',/[\u0621-\u064a]/,`${item.id}: ${word.text}`);
          }
        }
      }
      for(const accent of ['us','gb'])timing(`${item.id}-c${chapter+1}-${accent}`,english);
    }
  }
});

test('the original stories keep their translations and have separate word timing for each accent',()=>{
  for(const story of stories){
    const chapters=story.biography?.chapters??[{start:0,end:story.sentences.length}];
    for(const [index,chapter] of chapters.entries()){
      const lines=story.sentences.slice(chapter.start,chapter.end);
      for(const sentence of lines)assert.match(sentence.arabic,/[\u0621-\u064a]/);
      for(const accent of ['us','gb'])timing(`${story.id}-${index+1}-${accent}`,lines.map(line=>line.english));
    }
  }
});
