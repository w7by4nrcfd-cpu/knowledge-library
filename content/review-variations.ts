import type {Question} from './types';

const alternate=[
  ['ibn-battuta-q1','A museum needs a label for the start of the journey. Which is supported by the text?',
    'A religious journey that later opened up other opportunities.','A job in Delhi that required passing through Mecca.','A diplomatic mission organised by a ruler in Mali.','بدأت الرحلة بقصد الحج ولم تكن الوظائف اللاحقة سبب المغادرة.'],
  ['sun-and-wind-q1','What part of the contest made the traveller less likely to remove the coat?',
    'The Wind made the air around him feel harsher.','The traveller was embarrassed by the Sun’s attention.','The road grew too warm when the Wind blew.','اشتداد الريح جعل المعطف أكثر أهمية للمسافر، فتمسّك به.'],
  ['the-lighthouse-q1','Which person was omitted by the committee’s first definition of a lighthouse user?',
    'A nurse who uses the beam to find her way home.','A captain using maritime navigation equipment.','An engineer measuring the maintenance cost.','ركز التعريف الأول على السفن، وأغفل مستخدمي الضوء على البر.'],
  ['b1-1-listening-1','Which part of the building does the recording ask you to associate with Noor’s shift today?',
    'The basement.','The floor on which the IT desk is normally located.','The reception area near the entrance.','تصرح نور بأنها تعمل اليوم في القبو، وتختلف هذه المعلومة عن مكانها المعتاد.'],
] as const;

export function buildReviewVariations(lookup:Record<string,Question>) {
  return alternate.flatMap(([id,prompt,correct,first,second,why],index)=>{
    const original=lookup[id];
    if(!original)return [];
    const answer=(index+1)%3;
    const options:string[]=[first,second];
    options.splice(answer,0,correct);
    return [{...original,id:id+'-review',prompt,answer,options,why,parallelTo:id}];
  });
}
