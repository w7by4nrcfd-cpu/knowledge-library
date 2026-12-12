import {stories} from '../content/stories';
import {storyCards,wordAtSentence} from '../content/story-glossary';
import {nextLevel,type Progress} from './learning';

export function recommendStory(progress:Progress) {
  const ordered=stories.filter(story=>!progress.paths[story.id]?.review);
  const resume=ordered
    .filter(story=>progress.reading[story.id]&&(!progress.reading[story.id].finished||progress.paths[story.id]?.read))
    .sort((a,b)=>progress.reading[b.id].at-progress.reading[a.id].at)[0];
  if(resume) return {story:resume,reason:'resume' as const};
  const performance=progress.skillsStats.reading;
  const stretch=performance.total>=6&&performance.right/performance.total>=.83?nextLevel(progress.ceFR):undefined;
  const story=(stretch&&ordered.find(item=>item.level===stretch&&!progress.reading[item.id]?.finished))??
    ordered.find(item=>item.level===progress.ceFR&&!progress.reading[item.id]?.finished)??ordered[0];
  return story?{story,reason:story.level===stretch?'stretch' as const:'level' as const}:undefined;
}

export function savedStoryCards(progress:Progress,now=Date.now()) {
  const cards=[...progress.savedReadingWords].flatMap(id=>storyCards[id]?[wordAtSentence(storyCards[id],progress.wordContexts[id])]:[]);
  const due=cards.filter(card=>!progress.cards[card.id]||progress.cards[card.id].due<=now);
  return {cards,due};
}

export function storyChapterIndex(story:typeof stories[number],position:number) {
  return Math.max(0,story.biography?.chapters.findIndex(chapter=>position>=chapter.start&&position<chapter.end)??0);
}
