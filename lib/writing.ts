export const countWords=(text:string)=>text.trim().match(/[a-z]+(?:['’][a-z]+)*/gi)?.length??0;
export type Feedback={match:string; hint:string; replacement?:string};
export function reviewWriting(text:string):Feedback[] {
  const feedback:Feedback[]=[];
  const rules:[RegExp,string,string?][]=[
    [/\bI has\b/g,'الفاعل I يأخذ have.','I have'],
    [/\b(he|she|it) have\b/gi,'الفاعل المفرد يأخذ has في الجملة الخبرية ما لم يسبق بتركيب مثل does.'],
    [/\b(I|you|we|they) is\b/gi,'راجع مطابقة الفاعل مع فعل be. الحرف I يأخذ am وyou/we/they تأخذ are.'],
    [/\b(does|did) not (goes|works|uses|went|had|saw)\b/gi,'بعد does أو did نستخدم مصدر الفعل.'],
    [/\bshould to\b/gi,'بعد should يأتي المصدر مباشرة دون to.','should'],
    [/\bmust to\b/gi,'بعد must يأتي المصدر مباشرة دون to.','must'],
    [/\binformations\b/gi,'information غير معدودة عادةً في الإنجليزية القياسية.','information'],
    [/\badvices\b/gi,'advice غير معدودة عادةً. استخدم a piece of advice عند الحاجة.','advice'],
    [/\bI am agree\b/gi,'agree فعل ولا يسبقه am في هذا السياق.','I agree'],
    [/\bdepend of\b/gi,'حرف الجر المعتاد بعد depend هو on.','depend on'],
    [/\bdiscuss about\b/gi,'discuss يتعدى إلى موضوع النقاش مباشرةً.','discuss'],
    [/\bcan able to\b/gi,'يمكنك اختيار can أو be able to بحسب السياق.'],
    [/\b(i)\b/g,'يكتب ضمير المتكلم I بحرف كبير.','I'],
    [/\b([a-z]+)\s+\1\b/gi,'راجع تكرار الكلمة المتجاورة. قد يكون مقصودًا في بعض السياقات.'],
    [/\s+[,.!?]/g,'أزل الفراغ قبل علامة الترقيم في الكتابة الإنجليزية.'],
  ];
  for(const [pattern,hint,replacement] of rules) for(const match of text.matchAll(pattern)) feedback.push({match:match[0],hint,replacement});
  if(text.trim()&&!/[.!?]["”']?$/.test(text.trim())) feedback.push({match:text.trim().slice(-32),hint:'تحقق من وجود علامة ترقيم في نهاية الجملة.'});
  return feedback;
}
