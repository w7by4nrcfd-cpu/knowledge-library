import {stories} from '../content/stories';
import {units} from '../content/units';

const passages=units.map(unit=>({
  file:`audio/${unit.id}.mp3`,
  lines:unit.listening.replace(/\b([A-Z][a-z]+): /g,'$1 says, ').split(/(?<=[.!?])\s+/),
  pace:unit.level==='B1'?1.1:1.03,
}));
const narration=stories.flatMap(story=>{
  const chapters=story.biography?.chapters??[{start:0,end:story.sentences.length}];
  return chapters.map(({start,end},index)=>({
    file:`audio/stories/${story.id}-${index+1}.mp3`,
    lines:story.sentences.slice(start,end).map(sentence=>sentence.english),
    pace:story.level==='B1'?1.1:1.04,
  }));
});
console.log(JSON.stringify([...narration,...passages]));
