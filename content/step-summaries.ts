// ملخصات STEP. أضف كل ملخص كعنصر جديد بمعرّف ثابت لا يتغير.
// body يقبل نصًا متعدد الأسطر، والعربية والإنجليزية معًا.
export type StepSummary = {id: string; title: string; topic?: string; body: string};

export const stepSummaries: StepSummary[] = [];
