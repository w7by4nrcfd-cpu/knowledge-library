import data from './index.json';
import type {Question} from '../types';
import type {KnowledgeMeta,KnowledgeGloss} from './schema';

export const readingRates={B1:95,B2:110,C1:125} as const;
export const countEnglishWords=(text:string)=>[...text.matchAll(/[a-zA-Z0-9]+(?:[’'-][a-zA-Z0-9]+)*/g)].length;
export const knowledgeItems=data.items as KnowledgeMeta[];
export const knowledgeById=Object.fromEntries(knowledgeItems.map(item=>[item.id,item])) as Record<string,KnowledgeMeta>;
export const knowledgeQuestions=data.questions as Question[];
export const knowledgeCards=Object.fromEntries((data.cards as (KnowledgeGloss&{storyId:string})[]).map(card=>[card.id,card]));
