import type {Level} from '../types';

export const categories={
  history:['التاريخ والحضارات','History & civilizations'],
  science:['العلوم والفضاء','Science & space'],
  technology:['التقنية والأمن السيبراني','Technology & cybersecurity'],
  economics:['الاقتصاد والأعمال','Economics & business'],
  psychology:['علم النفس وتطوير الذات','Psychology & personal development'],
  adventure:['الغموض والمغامرات والاستكشاف','Mystery, adventure & exploration'],
} as const;
export type Category=keyof typeof categories;
export type KnowledgeKind='article'|'fiction';
export type KnowledgeChapter={title:string;titleAr:string;paragraphs:string[];summaryAr:string};
export type KnowledgeGloss={term:string;meaning:string;chapter:number;example:string;id:string;sentenceId:string};
export type KnowledgeMeta={
  id:string;category:Category;title:string;titleAr:string;description:string;descriptionAr:string;
  level:Level;kind:KnowledgeKind;words:number;minutes:number;paragraphs:number;chapters:number;cover:string;
};
export type KnowledgeEntry=KnowledgeMeta & {
  chaptersData:KnowledgeChapter[];
  sources:{label:string;url:string}[];
  glosses:KnowledgeGloss[];
  questionIds:string[];
  recall:{prompt:string;model:string}[];
  listening:{chapter:number;prompt:string;promptAr:string;transcript:string;model:string};
  speaking:string[];
  summary:{prompt:string;checklist:string[]};
};
