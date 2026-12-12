'use client';
import {useMemo,useState} from 'react';
import {Bookmark,BookOpen,Clock3,Search} from 'lucide-react';
import {knowledgeItems,countEnglishWords,readingRates} from '../content/knowledge/catalog';
import {categories,type Category,type KnowledgeMeta} from '../content/knowledge/schema';
import {stories,storyById} from '../content/stories';
import type {NewEntry,Progress} from '../lib/learning';
import {Cover} from './story-cover';
import type {Translate} from './quiz';

const tidy=(text:string)=>text.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[أإآ]/g,'ا').trim();
type ShelfMeta=Omit<KnowledgeMeta,'category'> & {category:Category|'legacy'};
const legacy:ShelfMeta[]=stories.map(story=>{
  const words=countEnglishWords(story.sentences.map(s=>s.english).join(' '));
  return {id:story.id,category:story.biography?'history':'legacy',title:story.title,titleAr:story.arabicTitle,
    descriptionAr:story.description[0],description:story.description[1],level:story.level,
    kind:story.biography?'article':'fiction',words,minutes:Math.ceil(words/readingRates[story.level]),paragraphs:story.sentences.length,
    chapters:story.biography?.chapters.length??1,cover:''};
});

export const kindLabel=(kind:KnowledgeMeta['kind'],t:Translate)=>kind==='article'?t('معرفي موثّق','Sourced nonfiction'):t('قصة خيالية','Fiction');
export const difficulty=(level:KnowledgeMeta['level'],t:Translate)=>level==='B1'?t('متوسط','Intermediate'):
  level==='B2'?t('فوق المتوسط','Upper intermediate'):t('متقدم','Advanced');

export function LibraryShelf({progress,t,open,add}:{progress:Progress;t:Translate;open:(id:string)=>void;add:(entry:NewEntry)=>void}) {
  const [query,setQuery]=useState('');
  const [category,setCategory]=useState('all');
  const [length,setLength]=useState('all');
  const [level,setLevel]=useState('all');
  const [list,setList]=useState('all');
  const [count,setCount]=useState(12);
  const rows=useMemo(()=>[...knowledgeItems,...legacy].filter(item=>{
    const state=progress.reading[item.id];
    return (!query.trim()||tidy([item.title,item.titleAr,item.description,item.descriptionAr].join(' ')).includes(tidy(query)))&&
      (category==='all'||item.category===category)&&(level==='all'||item.level===level)&&
      (length==='all'||(length==='short'&&item.minutes<10)||(length==='standard'&&item.minutes>=10&&item.minutes<45)||(length==='book'&&item.minutes>=45))&&
      (list==='all'||(list==='favorite'&&progress.favorites.has(item.id))||
        (list==='reading'&&!!state&&!state.finished)||(list==='completed'&&!!state?.finished));
  }),[query,category,length,level,list,progress.reading,progress.favorites]);
  const reset=()=>{setQuery('');setCategory('all');setLength('all');setLevel('all');setList('all');setCount(12);};
  return <section className="knowledge-shelf">
    <div className="knowledge-controls">
      <label className="search"><Search size={19}/><input type="search" value={query}
        aria-label={t('ابحث في المكتبة','Search the library')} placeholder={t('ابحث عن قصة أو موضوع…','Find a title or topic…')}
        onChange={event=>{setQuery(event.target.value);setCount(12);}}/></label>
      <div className="knowledge-filters">
        <label>{t('التصنيف','Category')}<select value={category} onChange={e=>{setCategory(e.target.value);setCount(12);}}>
          <option value="all">{t('الكل','All categories')}</option>
          {Object.entries(categories).map(([key,name])=><option value={key} key={key}>{t(name[0],name[1])}</option>)}
          <option value="legacy">{t('القصص الأصلية السابقة','Original collection')}</option>
        </select></label>
        <label>{t('المستوى','Level')}<select value={level} onChange={e=>{setLevel(e.target.value);setCount(12);}}>
          <option value="all">{t('الكل','All levels')}</option>{['B1','B2','C1'].map(key=><option key={key}>{key}</option>)}
        </select></label>
        <label>{t('المدة','Duration')}<select value={length} onChange={e=>{setLength(e.target.value);setCount(12);}}>
          <option value="all">{t('الكل','Any duration')}</option>
          <option value="short">{t('أقل من 10 دقائق','Under 10 min')}</option>
          <option value="standard">{t('10–44 دقيقة','10–44 min')}</option>
          <option value="book">{t('45–90 دقيقة','45–90 min')}</option>
        </select></label>
      </div>
    </div>
    <nav className="segment knowledge-lists" aria-label={t('قوائم المكتبة','Library lists')}>
      {([['all','الكل','All'],['favorite','المفضلة','Favorites'],['reading','قيد القراءة','In progress'],['completed','المكتملة','Finished']] as const).map(([key,ar,en])=>
        <button key={key} aria-pressed={list===key} onClick={()=>{setList(key);setCount(12);}}>{t(ar,en)}</button>)}
    </nav>
    <small className="muted" aria-live="polite"><bdi>{rows.length}</bdi> {t('عنوان','titles')}</small>
    {rows.length?<div className="story-grid knowledge-grid">{rows.slice(0,count).map(item=>{
      const state=progress.reading[item.id];
      const saved=progress.favorites.has(item.id);
      return <article className="panel knowledge-tile" key={item.id}>
        <button className="knowledge-cover-button" aria-label={t(item.titleAr,item.title)} onClick={()=>open(item.id)}>
          {item.cover?<img className="knowledge-cover" src={item.cover} loading="lazy" decoding="async" alt="" width={864} height={486}/>:<Cover story={storyById[item.id]}/>}
        </button>
        <button className="icon-btn knowledge-favorite" aria-pressed={saved} aria-label={saved?t('إزالة من المفضلة','Remove from favorites'):t('إضافة للمفضلة','Add to favorites')}
          onClick={()=>add({kind:'library-favorite',story:item.id,saved:!saved})}><Bookmark size={19} fill={saved?'currentColor':'none'}/></button>
        <div className="knowledge-tile-copy">
          <small className="muted">{item.category==='legacy'?t('مجموعة القصص الأصلية','Original story collection'):t(categories[item.category][0],categories[item.category][1])} · {kindLabel(item.kind,t)}</small>
          <h2><button onClick={()=>open(item.id)}>{t(item.titleAr,item.title)}</button></h2>
          <p className="muted">{t(item.descriptionAr,item.description)}</p>
          <div className="knowledge-meta"><bdi>{item.level}</bdi><span>{difficulty(item.level,t)}</span><span><Clock3 size={15}/>{item.minutes} {t('دقيقة','min')}</span>
            <span>{item.words.toLocaleString()} {t('كلمة','words')}</span></div>
          {state&&<small className="muted">{state.finished?t('مكتملة','Finished'):t('قيد القراءة','In progress')}</small>}
        </div>
      </article>;
    })}</div>:<div className="panel empty"><BookOpen/><p>{t('لا توجد عناوين تطابق البحث والتصفية.','No titles match these filters.')}</p><button className="btn secondary" onClick={reset}>{t('إعادة ضبط','Reset filters')}</button></div>}
    {count<rows.length&&<button className="btn secondary" onClick={()=>setCount(count+12)}>{t('اعرض المزيد','Show more')}</button>}
  </section>;
}
