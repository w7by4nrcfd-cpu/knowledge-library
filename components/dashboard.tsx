import {ClipboardCheck,MessagesSquare,Flame,Volume2} from 'lucide-react';
import {knowledgeItems} from '../content/knowledge/catalog';
import {vocabulary} from '../content/curriculum';
import {stories} from '../content/stories';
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
  {id:'speaking',Icon:MessagesSquare,label:['المحادثة','Speaking'],detail:['تحدّث بالإنجليزية','Speak in English']},
  {id:'exams',Icon:ClipboardCheck,label:['الاختبارات','Exams'],detail:['قِس مستواك وتقدّمك','Check your level and progress']},
] as const;

const dayIndex=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);};
function speak(word:string) {
  try {
    const voice=new SpeechSynthesisUtterance(word);voice.lang='en-US';voice.rate=.9;
    speechSynthesis.cancel();speechSynthesis.speak(voice);
  } catch {}
}
function greeting(t:Translate) {
  const hour=new Date().getHours();
  return hour<12?t('صباح الخير','Good morning'):hour<18?t('مساء الخير','Good afternoon'):t('مساء النور','Good evening');
}

export function Dashboard({progress,t,startReading,open}:{progress:Progress;t:Translate;startReading:(id:string)=>void;open:(tab:string)=>void}) {
  const pool=vocabulary.filter(word=>word.level===progress.ceFR);
  const word=pool.length?pool[dayIndex()%pool.length]:undefined;
  const shelf=stories.filter(item=>!item.biography).slice(0,6);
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
  return <div className="home-v5 home-morning">
    <div className="home-hello">
      <div>
        <span className="home-greeting">{greeting(t)}</span>
        <h1>{resume?t('نكمل قصتك؟','Shall we continue your story?'):t('جاهز لقصة اليوم؟','Ready for today’s story?')}</h1>
      </div>
      <span className="streak-pill" title={t('أيام متتالية من التعلّم','Days learning in a row')}>
        <Flame size={18} aria-hidden="true"/>{progress.streak?<><bdi>{progress.streak}</bdi><small>{progress.streak===1?t('يوم','day'):t('أيام','days')}</small></>:<small>{t('ابدأ سلسلتك','Start a streak')}</small>}
      </span>
    </div>
    {chosen?<button type="button" className="home-story" onClick={()=>startReading(chosen.id)}>
      <span className="home-story-art">
        {feature?<img className="knowledge-cover" src={feature.cover} width={864} height={486} alt=""/>:story&&<Cover story={story} eager/>}
        <span className="home-story-badge"><bdi>{chosen.level}</bdi><span aria-hidden="true"> · </span><bdi>{minutes} {t('دقيقة','min')}</bdi></span>
      </span>
      <span className="home-story-copy">
        <span className="home-story-kicker">{resume?t('تابع من حيث توقفت','Continue where you left off'):t('ابدأ القراءة','Start reading')}</span>
        <strong className="home-story-title" lang="en" dir="ltr">{chosen.title}</strong>
        <span className="home-story-foot">
          <span className="home-story-progress" role="progressbar" aria-label={t('تقدّم القصة','Story progress')}
            aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} style={{'--read':percent+'%'} as React.CSSProperties}/>
          <small><bdi>{percent}%</bdi></small>
        </span>
      </span>
    </button>:<button className="home-story home-story-copy" onClick={()=>open('reading')}>{t('افتح مكتبة القصص','Open the story library')}</button>}
    {word&&<section className="word-of-day" aria-label={t('كلمة اليوم','Word of the day')}>
      <div>
        <span className="word-of-day-label">{t('كلمة اليوم','Word of the day')}</span>
        <strong lang="en" dir="ltr">{word.word}</strong>
        <span className="word-of-day-meaning">{word.meaning}</span>
      </div>
      <button type="button" className="word-of-day-play" onClick={()=>speak(word.word)} aria-label={t('استمع إلى نطق الكلمة','Hear the word')}>
        <Volume2 size={22} aria-hidden="true"/>
      </button>
    </section>}
    <section className="home-shelf">
      <div className="home-shelf-head">
        <h2>{t('رفّ القصص','Story shelf')}</h2>
        <button type="button" className="text-link" onClick={()=>open('reading')}>{t('عرض الكل','See all')}</button>
      </div>
      <div className="home-shelf-row">
        {shelf.map(item=><button type="button" key={item.id} className="shelf-book" onClick={()=>startReading(item.id)}>
          <Cover story={item}/>
          <span className="shelf-book-copy"><small><bdi>{item.level}</bdi></small><strong lang="en" dir="ltr">{item.title}</strong></span>
        </button>)}
      </div>
    </section>
    <div className="home-grid">
      {destinations.map(({id,Icon,label,detail})=><button type="button" key={id} className="home-destination" onClick={()=>open(id)}>
        <span className="home-destination-icon"><Icon aria-hidden="true" size={22} strokeWidth={2}/></span><strong>{t(label[0],label[1])}</strong><small>{t(detail[0],detail[1])}</small>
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
