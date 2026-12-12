'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import {Activity,BookOpen,BookOpenText,Brain,ChevronLeft,ClipboardCheck,Headphones,House,Layers3,MessagesSquare,Moon,Settings2,SquarePen,Sun,Target} from 'lucide-react';
import dynamic from 'next/dynamic';
import {lessons,unitById} from '../content/curriculum';
import type {Level,Question} from '../content/types';
import {knowledgeById} from '../content/knowledge/catalog';
import {storyById} from '../content/stories';
import {adaptive,derive,type ActiveExamMode} from '../lib/learning';
import {isPathStage,pathStages,type PathStage} from '../lib/path';
import {useHistory} from '../lib/use-history';
import {Analytics,Dashboard} from '../components/dashboard';
import {Cards,Catalog,Lesson,Productive} from '../components/catalog';
const Exam=dynamic(()=>import('../components/exams').then(module=>module.Exam));
const ExamMenu=dynamic(()=>import('../components/exams').then(module=>module.ExamMenu));
const Journey=dynamic(()=>import('../components/journey').then(module=>module.Journey));
const ReviewCenter=dynamic(()=>import('../components/review-center').then(module=>module.ReviewCenter));
import {Quiz,type Translate} from '../components/quiz';
import {Settings} from '../components/settings';
const LibraryShelf=dynamic(()=>import('../components/knowledge-shelf').then(module=>module.LibraryShelf));
const KnowledgeJourney=dynamic(()=>import('../components/knowledge-journey').then(module=>module.KnowledgeJourney));
import {storyActivities} from '../content/story-activities';

const mainNav=[
  {id:'dashboard',icon:House,ar:'الرئيسية',en:'Home'},
  {id:'reading',icon:BookOpenText,ar:'القراءة',en:'Read'},
  {id:'listening',icon:Headphones,ar:'الاستماع',en:'Listen'},
  {id:'mistakes',icon:Brain,ar:'المراجعة',en:'Review'},
  {id:'speaking',icon:MessagesSquare,ar:'المحادثة',en:'Speaking'},
];
const bottomNav=mainNav.filter(item=>item.id!=='speaking');
const moreNav=[
  {id:'units',icon:BookOpen,ar:'الوحدات التعليمية',en:'Learning units'},
  {id:'grammar',icon:BookOpen,ar:'القواعد',en:'Grammar'},
  {id:'vocabulary',icon:Layers3,ar:'المفردات',en:'Vocabulary'},
  {id:'reading/exercises',icon:BookOpenText,ar:'تمارين الفهم',en:'Comprehension drills'},
  {id:'writing',icon:SquarePen,ar:'الكتابة',en:'Writing'},
  {id:'exams',icon:ClipboardCheck,ar:'الاختبارات',en:'Exams'},
  {id:'placement',icon:Target,ar:'اختبار تشخيصي',en:'Placement test'},
  {id:'progress',icon:Activity,ar:'سجل التعلّم',en:'Learning record'},
  {id:'settings',icon:Settings2,ar:'الإعدادات',en:'Settings'},
];
type QuizState={items:Question[];lesson?:string};
type ReadingTab='library'|'exercises'|'words';
const routeFromHash=()=>{
  const [id,subroute,step]=location.hash.slice(1).split('/');
  const pathSource=(id==='path'&&(Object.hasOwn(storyById,subroute)||Object.hasOwn(unitById,subroute)||Object.hasOwn(knowledgeById,subroute)))||
    (id==='reading'&&Object.hasOwn(storyById,subroute))?subroute:undefined;
  const tab=pathSource?'path':[...mainNav,...moreNav].some(item=>item.id===id)?id:'dashboard';
  const reading:ReadingTab=tab==='reading'&&(subroute==='exercises'||subroute==='words')?subroute:'library';
  return {tab,reading,pathSource,stage:isPathStage(step)?step:'read' as const};
};

export default function Academy() {
  const history=useHistory();
  const [language,setLanguage]=useState<'ar'|'en'>('ar');
  const [theme,setTheme]=useState<'light'|'dark'>('light');
  const [initialized,setInitialized]=useState(false);
  const [tab,setTab]=useState('dashboard');
  const [selected,setSelected]=useState<string>();
  const [stage,setStage]=useState<PathStage>('read');
  const [quiz,setQuiz]=useState<QuizState>();
  const [exam,setExam]=useState<{mode:ActiveExamMode;level:Level;variant:number}>();
  const [reading,setReading]=useState<ReadingTab>('library');
  const [cards,setCards]=useState<'all'|'due'>('all');
  const [clock,setClock]=useState(Date.now);
  const menu=useRef<HTMLDetailsElement>(null);
  useEffect(()=>{
    try {
      setLanguage(localStorage.getItem('academy-language')==='en'?'en':'ar');
      const preferred=localStorage.getItem('academy-theme');
      setTheme(preferred==='dark'?'dark':'light');
    } catch {}
    const onHash=()=>{
      const route=routeFromHash();
      setTab(route.tab);setReading(route.reading);setSelected(route.pathSource);setStage(route.stage);setExam(undefined);setQuiz(undefined);
    };
    const updateClock=()=>setClock(Date.now());
    const closeOutside=(event:PointerEvent)=>{
      if(menu.current?.open&&event.target instanceof Node&&!menu.current.contains(event.target))menu.current.open=false;
    };
    const closeOnEscape=(event:KeyboardEvent)=>{
      if(event.key==='Escape'&&menu.current?.open){menu.current.open=false;menu.current.querySelector('summary')?.focus();}
    };
    onHash();setInitialized(true);
    window.addEventListener('hashchange',onHash);
    window.addEventListener('focus',updateClock);
    document.addEventListener('pointerdown',closeOutside);
    document.addEventListener('keydown',closeOnEscape);
    const timer=window.setInterval(updateClock,60000);
    return ()=>{
      window.removeEventListener('hashchange',onHash);window.removeEventListener('focus',updateClock);
      document.removeEventListener('pointerdown',closeOutside);document.removeEventListener('keydown',closeOnEscape);
      window.clearInterval(timer);
    };
  },[]);
  useEffect(()=>{
    document.documentElement.lang=language;
    document.documentElement.dir=language==='ar'?'rtl':'ltr';
    document.documentElement.dataset.theme=theme;
    if(initialized)try{localStorage.setItem('academy-language',language);localStorage.setItem('academy-theme',theme);}catch{}
  },[language,theme,initialized]);

  const progress=useMemo(()=>derive(history.events,Math.max(clock,history.events.at(-1)?.at??0)),[history.events,clock]);
  const t:Translate=(ar,en)=>language==='ar'?ar:en;
  const activeStory=tab==='path'&&selected?storyById[selected]:undefined;
  const knowledge=tab==='path'&&selected?knowledgeById[selected]:undefined;
  const lesson=lessons.find(item=>item.id===selected);
  const unit=selected&&(unitById[selected]??(lesson&&unitById[lesson.unit]));
  const sectionId=tab==='reading'&&reading==='exercises'?'reading/exercises':tab;
  const section=[...mainNav,...moreNav].find(item=>item.id===sectionId);
  const savedWords=tab==='reading'&&reading==='words';
  const jump=()=>window.scrollTo({top:0,behavior:'instant'});
  function go(path:string) {
    const hash='#'+path;
    if(window.location.hash!==hash)window.history.pushState({},'',hash);
    const route=routeFromHash();
    setTab(route.tab);setReading(route.reading);setSelected(route.pathSource);setStage(route.stage);setQuiz(undefined);setExam(undefined);
    if(route.tab==='vocabulary')setCards('all');
    if(menu.current)menu.current.open=false;
    jump();
  }
  function openPath(source:string,step?:PathStage) {
    const current=progress.paths[source];
    const next=step??(current&&pathStages.find(value=>!current[value]))??'read';
    go('path/'+source+'/'+next);
    if((storyById[source]||knowledgeById[source])&&!progress.reading[source])history.add({kind:'story-position',story:source,sentence:0});
  }
  function startQuiz(items:Question[],lessonId?:string) {
    setQuiz({items,lesson:lessonId});jump();
  }
  function startExam(mode:ActiveExamMode,level:Level) {
    const variant=progress.exams.filter(event=>event.result.mode===mode&&event.result.level===level).length;
    setExam({mode,level,variant});jump();
  }
  const pathItem=activeStory||(tab==='path'&&unit)||undefined;
  return <div className={'academy-shell academy-v5'+(tab==='dashboard'?' is-home':'')}>
    <header className="academy-header">
      <div className="header-inner">
        <button className="brand" type="button" onClick={()=>go('dashboard')} aria-label={t('العودة للرئيسية','Back to home')}>
          <span className="brand-title" dir="ltr" lang="en">Knowledge Library</span>
        </button>
        <div className="header-tools">
          <details className="site-menu" ref={menu}>
            <summary aria-label={t('المزيد والإعدادات','More and settings')} title={t('المزيد والإعدادات','More and settings')}><Settings2 size={20}/></summary>
            <nav className="more-links" aria-label={t('صفحات أخرى','More pages')}>
              {moreNav.map(({id,icon:Icon,ar,en})=><button key={id} type="button" onClick={()=>go(id)} aria-current={id===sectionId?'page':undefined}><Icon size={18}/>{t(ar,en)}</button>)}
            </nav>
          </details>
          <button className="theme-switch" type="button" aria-label={theme==='dark'?t('فعّل الوضع النهاري','Switch to light mode'):t('فعّل الوضع الليلي','Switch to dark mode')}
            onClick={()=>setTheme(theme==='dark'?'light':'dark')}>{theme==='dark'?<Moon size={22}/>:<Sun size={22}/>}</button>
        </div>
      </div>
    </header>
    <main className="main-content" id="content">
      {history.status==='storage'&&<p className="feedback negative" role="status">{t('تعذّر حفظ التقدّم على هذا الجهاز.','Progress could not be saved on this device.')}</p>}
      {!history.ready||!initialized?<div className="panel empty" role="status">{t('تُفتح الأكاديمية…','Opening your academy…')}</div>:
      quiz?<Quiz key={quiz.items.map(item=>item.id).join(',')} items={quiz.items} t={t} add={history.add} onExit={()=>{setQuiz(undefined);jump();}}
        onFinish={score=>{if(quiz.lesson&&score>=.75)history.add({kind:'lesson',lesson:quiz.lesson});}}/>:
      exam?<Exam key={exam.mode+exam.level+exam.variant} {...exam} t={t} add={history.add} exit={()=>{setExam(undefined);jump();}}/>:
      tab==='dashboard'?<Dashboard progress={progress} t={t} open={go} startReading={openPath}/>:
      <>
        <div className="section-heading">
          {(pathItem||knowledge)?<button className="back-link story-back" onClick={()=>go(activeStory||knowledge?'reading':'units')}><ChevronLeft size={18}/>{activeStory||knowledge?t('المكتبة','Library'):t('الوحدات التعليمية','Learning units')}</button>:
          unit?<button className="back-link story-back" type="button" onClick={()=>{setSelected(undefined);jump();}}><ChevronLeft size={18}/>{t('كل التدريبات','All exercises')}</button>:
          <h1>{savedWords?t('المراجعة','Review'):tab==='reading'&&reading==='library'?t('المكتبة المعرفية','Knowledge Library'):section?t(section.ar,section.en):t('مسار التعلّم','Learning path')}</h1>}
        </div>
        {pathItem&&<Journey key={pathItem.id+stage+(history.user?.id??'guest')} item={pathItem} stage={stage} t={t} progress={progress} add={history.add}
          goStage={step=>openPath(pathItem.id,step)} onQuiz={startQuiz} home={()=>go('dashboard')}/>}
        {knowledge&&<KnowledgeJourney key={knowledge.id+(history.user?.id??'guest')} item={knowledge} stage={stage} t={t} progress={progress}
          add={history.add} goStage={step=>openPath(knowledge.id,step)} home={()=>go('reading')}/>}
        {tab==='reading'&&reading==='library'&&<LibraryShelf t={t} progress={progress} add={history.add} open={openPath}/>}
        {(tab==='mistakes'||savedWords)&&<ReviewCenter t={t} progress={progress} add={history.add} back={()=>go('reading')}/>}
        {(tab==='units'||tab==='listening'||tab==='speaking'||sectionId==='reading/exercises')&&!unit&&<>
          {(tab==='listening'||tab==='speaking')&&<section className="path-launch panel">
            <h2>{tab==='listening'?t('استمع إلى قصة','Listen to a story'):t('تحدّث عن قصة','Talk about a story')}</h2>
            <div className="path-options">{Object.keys(storyActivities).slice(0,3).map(id=><button key={id} className="btn secondary" onClick={()=>openPath(id,tab==='listening'?'listen':'speak')}>{t(storyById[id].arabicTitle,storyById[id].title)}</button>)}</div>
          </section>}
          <Catalog key={sectionId} section={tab} level={progress.ceFR} t={t} progress={progress} open={id=>openPath(id,tab==='listening'?'listen':tab==='speaking'?'speak':undefined)}/>
        </>}
        {tab==='grammar'&&(unit?<Lesson unit={unit} kind={lesson?.kind??'grammar'} done={!!selected&&progress.completed.has(selected)} t={t}
            onQuiz={items=>startQuiz(items,lesson?.id)}/>:<Catalog key={sectionId} section={tab} level={progress.ceFR} t={t} progress={progress} open={id=>{setSelected(id);jump();}}/>)}
        {tab==='writing'&&(unit?<Productive key={unit.id+'-'+(history.user?.id??'guest')} unit={unit} kind="writing" initial={progress.drafts['writing'+unit.id]??''} t={t} add={history.add}/>:
          <Catalog key={tab} section={tab} level={progress.ceFR} t={t} progress={progress} open={id=>{setSelected(id);jump();}}/>)}
        {tab==='vocabulary'&&<>
          <div className="segment"><button aria-pressed={cards==='all'} onClick={()=>setCards('all')}>{t('جميع البطاقات','All cards')}</button>
            <button aria-pressed={cards==='due'} onClick={()=>setCards('due')}>{t('المستحقة للمراجعة','Due for review')}</button></div>
          <Cards key={progress.ceFR+cards} level={progress.ceFR} t={t} add={history.add} mode={cards} progress={progress}
            onPractice={()=>startQuiz(adaptive(progress,'vocabulary',undefined,10))}/>
        </>}
        {tab==='exams'&&<ExamMenu progress={progress} level={progress.ceFR} t={t} open={startExam}/>}
        {tab==='placement'&&<section className="panel quiet-panel">
          <p>{t('اختبار يجمع القواعد والمفردات والقراءة والاستماع ويقترح نقطة بداية مناسبة.','Try grammar, vocabulary, reading and listening questions to find a suitable starting point.')}</p>
          <button className="btn primary" onClick={()=>startExam('placement','B1')}>{t('ابدأ الاختبار','Start assessment')}</button>
        </section>}
        {tab==='progress'&&<Analytics progress={progress} t={t}/>}
        {tab==='settings'&&<Settings key={history.user?.id??'guest'} history={history} t={t} theme={theme} setTheme={setTheme} language={language} setLanguage={setLanguage}/>}
      </>}
    </main>
    <nav className="bottom-nav" aria-label={t('التنقل الرئيسي','Main navigation')}>
      {bottomNav.map(({id,icon:Icon,ar,en})=>{
        const current=id==='reading'?tab==='reading'||tab==='path':id===tab;
        return <button key={id} type="button" onClick={()=>go(id)} aria-current={current?'page':undefined}><Icon size={21} aria-hidden="true"/>{t(ar,en)}</button>;
      })}
    </nav>
  </div>;
}
