import type {Item, Unit} from './types';
export function unit(
  title:string,titleAr:string,grammar:string,rule:string,ruleAr:string,example:string,
  reading:string,listening:string,writing:string,speaking:string,model:string,
  grammarBank:string,readingBank:string,listeningBank:string
):Omit<Unit,'id'|'level'> {
  const items=(bank:string)=>bank.trim().split('\n').map(line=>line.trim().split('|') as Item);
  return {title,titleAr,grammar,rule,ruleAr,example,reading,listening,writing,speaking,model,
    grammarItems:items(grammarBank),readingItems:items(readingBank),listeningItems:items(listeningBank)};
}
