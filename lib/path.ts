export const pathStages = ['read','words','listen','speak','check','review'] as const;
export type PathStage = typeof pathStages[number];
export const pathLabels: Record<PathStage,[string,string]> = {
  read:['القراءة','Read'],words:['المفردات','Words'],listen:['الاستماع','Listen'],
  speak:['المحادثة','Speak'],check:['اختبار الفهم','Check understanding'],review:['المراجعة','Review'],
};
export const isPathStage = (value:string):value is PathStage => pathStages.some(stage=>stage===value);
export const nextPathStage = (stage:PathStage) => pathStages[pathStages.indexOf(stage)+1];
