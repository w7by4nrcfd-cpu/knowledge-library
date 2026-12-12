import type {Level, Question} from './types';

export type StorySentence = {id:string; english:string; arabic:string};
export type StorySource={label:string;url:string};
export type StoryFigure={caption:[string,string]} & (
  {panel:number} | {image:string;credit:StorySource}
);
export type StoryChapter={title:[string,string];start:number;end:number;questions:Question[];figure?:StoryFigure};
export type Story = {
  id:string; level:Level; title:string; arabicTitle:string; description:[string,string];
  cover:number; coverImage?:string; genre:'fable'|'mystery'|'everyday'|'drama'|'history';
  biography?:{chapters:StoryChapter[];sources:StorySource[]};
  sentences:StorySentence[]; questions:Question[];
  source?:{label:string; url:string};
};
export type StoryDefinition = Pick<Story,'id'|'level'|'title'|'arabicTitle'|'description'|'cover'|'coverImage'|'genre'|'source'>;
export function story(meta:StoryDefinition, text:string, check:string):Story {
  const sentences=text.trim().split('\n').filter(line=>line.trim()).map((line,index)=>{
    const [english,arabic]=line.trim().split('|');
    return {id:meta.id+'-s'+(index+1),english,arabic};
  });
  const questions=check.trim().split('\n').filter(line=>line.trim()).map((line,index):Question=>{
    const [prompt, correct, wrong1, wrong2, why]=line.trim().split('|');
    const options=[wrong1,wrong2];
    const answer=(meta.cover+index)%3;
    options.splice(answer,0,correct);
    return {id:meta.id+'-q'+(index+1),level:meta.level,skill:'reading',topic:meta.title,source:meta.id,prompt,answer,options,why};
  });
  return {...meta,sentences,questions};
}

type ChapterInput={title:[string,string];text:string;quiz:string;figure?:StoryChapter['figure']};
export function biography(meta:StoryDefinition,sources:StorySource[],chapters:ChapterInput[]):Story {
  const data=story(meta,chapters.map(chapter=>chapter.text.trim()).join('\n'),chapters.map(chapter=>chapter.quiz.trim()).join('\n'));
  let sentenceOffset=0,questionOffset=0;
  data.biography={sources,chapters:chapters.map(({title,text,quiz,figure})=>{
    const start=sentenceOffset;
    sentenceOffset+=text.trim().split('\n').filter(line=>line.trim()).length;
    const firstQuestion=questionOffset;
    questionOffset+=quiz.trim().split('\n').filter(line=>line.trim()).length;
    return {title,start,end:sentenceOffset,questions:data.questions.slice(firstQuestion,questionOffset),figure};
  })};
  return data;
}
