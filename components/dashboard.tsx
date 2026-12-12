import {BookOpen,Headphones,MessagesSquare,Brain} from 'lucide-react';
import {knowledgeItems} from '../content/knowledge/catalog';
import type {Skill} from '../content/types';
import type {Progress} from '../lib/learning';
import {recommendStory} from '../lib/reading';
import {readingMinutes} from '../content/story-glossary';
import {Cover} from './story-cover';
import type {Translate} from './quiz';

export const skillText:Record<Skill,[string,string]>={
  grammar:['القواعد','Grammar'],vocabulary:['المفردات','Vocabulary'],reading:['القراءة','Reading'],listening:['الاستماع','Listening'],
};

const destinations=[
  {id:'reading',Icon:BookOpen,label:['القراءة','Reading'],detail:['تصفّح القصص والمقالات','Explore stories and articles']},
  {id:'listening',Icon:Headphones,label:['الاستماع','Listening'],detail:['استمع وافهم','Listen and understand']},
  {id:'speaking',Icon:MessagesSquare,label:['المحادثة','Speaking'],detail:['تحدّث بالإنجليزية','Speak in English']},
  {id:'mistakes',Icon:Brain,label:['المراجعة','Review'],detail:['ثبّت كلماتك وتعلّم من أخطائك','Remember words and learn from mistakes']},
] as const;

export function Dashboard({progress,t,startReading,open}:{progress:Progress;t:Translate;startReading:(id:string)=>void;open:(tab:string)=>void}) {
  const suggestion=recommendStory(progress);
  const story=suggestion?.story;
  const latest=knowledgeItems.filter(item=>progress.reading[item.id]&&!progress.paths[item.id]?.review)
    .sort((a,b)=>progress.reading[b.id].at-progress.reading[a.id].at)[0];
  const feature=latest&&progress.reading[latest.id].at>=(story?progress.reading[story.id]?.at??0:0)?latest:undefined;
  const chosen=feature??story;
  const resume=!!feature||suggestion?.reason==='resume';
  const current=chosen&&progress.reading[chosen.id];
  const total=feature?.paragraphs??story?.sentences.length??1;
  const minutes=feature?.minutes??(story?readingMinutes(story):0);
  const percent=current?(current.finished?100:Math.round(current.furthest*100/total)):0;
  return <div className="home-v5">
    <h1>{t('ماذا تريد أن تتعلّم اليوم؟','What would you like to learn today?')}</h1>
    {chosen?<button type="button" className="home-story" onClick={()=>startReading(chosen.id)}>
      {feature?<img className="knowledge-cover" src={feature.cover} width={864} height={486} alt=""/>:story&&<Cover story={story} eager/>}
      <span className="home-story-copy">
        <span className="muted">{resume?t('أكمل القراءة','Continue reading'):t('ابدأ القراءة','Start reading')}</span>
        <strong className="home-story-title" lang="en" dir="ltr">{chosen.title}</strong>
        <span className="home-story-meta"><bdi>{chosen.level}</bdi><span aria-hidden="true"> · </span><bdi>{minutes} {t('دقيقة','min')}</bdi></span>
        {current&&<span className="home-story-progress" role="progressbar" aria-label={t('تقدّم القصة','Story progress')}
          aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} style={{'--read':percent+'%'} as React.CSSProperties}/>}
      </span>
    </button>:<button className="home-story home-story-copy" onClick={()=>open('reading')}>{t('افتح مكتبة القصص','Open the story library')}</button>}
    <div className="home-grid">
      {destinations.map(({id,Icon,label,detail})=><button type="button" key={id} className="home-destination" onClick={()=>open(id)}>
        <Icon aria-hidden="true" size={26} strokeWidth={1.9}/><strong>{t(label[0],label[1])}</strong><small>{t(detail[0],detail[1])}</small>
      </button>)}
    </div>
  </div>;
}

export function Analytics({progress,t}:{progress:Progress;t:Translate}) {
  if(!progress.attempts)return <section className="panel quiet-panel"><p>{t('ستظهر نتيجة كل مهارة بعد أن تجيب عن أسئلتها.','Skill results appear after you answer practice questions.')}</p></section>;
  return <section className="panel quiet-panel">
    <h2>{t('دقة الإجابات','Answer accuracy')}</h2>
    <div className="skill-bars">{Object.entries(progress.skillsStats).map(([key,item])=>{
      if(!item.total)return null;
      const percent=Math.round(item.right*100/item.total);
      return <div key={key}><div className="spread">
        <strong>{t(...skillText[key as Skill])}</strong><bdi>{item.right} / {item.total}</bdi>
      </div><div className="quiz-progress" role="progressbar" aria-label={t(...skillText[key as Skill])}
        aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}><span style={{width:percent+'%'}}/></div></div>;
    })}</div>
  </section>;
}
