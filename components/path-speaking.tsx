'use client';
import {useState} from 'react';
import {Volume2} from 'lucide-react';
import type {Conversation} from '../content/story-activities';
import type {Unit} from '../content/types';
import {say,Voice} from './productive';
import type {Translate} from './quiz';

const unitConversation=(unit:Unit):Conversation=>({
  opening:unit.speaking,
  choices:[
    {label:'Ask a clarifying question first',reply:'I want to make sure I understand your question. What detail would make the biggest difference here?',
      prompt:'Ask a specific question for this situation. Explain what you would do with the answer.'},
    {label:'Suggest a way forward first',reply:'I see what you suggest, but it may be hard to put into practice immediately. Do you have a fallback?',
      prompt:'Make a practical suggestion for this situation and offer an alternative if the first option fails.'},
  ],
});

export function PathSpeaking({conversation,unit,t,initial,onSave}:{conversation?:Conversation;unit?:Unit;t:Translate;initial:string;onSave:(text:string)=>void}) {
  const script=conversation??(unit&&unitConversation(unit));
  const [branch,setBranch]=useState(-1);
  const [text,setText]=useState(initial);
  const [voice,setVoice]=useState('');
  if(!script)return null;
  const response=script.choices[branch];
  const prompt=response?.reply??script.opening;
  return <section className="panel path-panel">
    <div className="spread">
      <h2>{t('تدرّب على المحادثة','Conversation practice')}</h2>
      <button type="button" className="icon-btn" aria-label={t('استمع لسؤال المحادثة','Listen to the conversation prompt')} onClick={()=>{
        setVoice(say(prompt)?'':t('صوت المتصفح غير متاح.','Browser speech playback is unavailable.'));
      }}><Volume2 size={20}/></button>
    </div>
    <p className="muted small">{t('تمرين بدورين يتغيّر حسب اختيارك. الميكروفون اختياري لتفريغ الكلام.','A two-turn roleplay that branches with your choice. Microphone transcription is optional.')}</p>
    <p className="dialogue-bubble" dir="ltr" lang="en">{script.opening}</p>
    <div className="path-options">{script.choices.map((choice,index)=><button type="button" key={choice.label}
      className={'btn '+(branch===index?'primary':'secondary')} lang="en" dir="ltr" aria-pressed={branch===index}
      onClick={()=>setBranch(index)}>{choice.label}</button>)}</div>
    {response&&<>
      <div aria-live="polite"><p className="dialogue-bubble" dir="ltr" lang="en">{response.reply}</p>
        <p dir="ltr" lang="en">{response.prompt}</p></div>
      {voice&&<p role="status" className="muted">{voice}</p>}
      <Voice t={t} onText={spoken=>setText(previous=>(previous+' '+spoken).trim().slice(0,6000))}/>
      <label className="input-label" htmlFor="path-speech">{t('ماذا قلت؟','What did you say?')}</label>
      <textarea id="path-speech" rows={4} lang="en" dir="ltr" maxLength={6000} value={text} onChange={event=>setText(event.target.value)}/>
      <button type="button" className="btn primary" disabled={!text.trim()} onClick={()=>onSave(text.trim())}>{t('احفظ الرد وتابع','Save and continue')}</button>
    </>}
    <p className="muted small">{t('التطبيق يحفظ ردك للمراجعة الذاتية. لا يمنح تقييمًا للنطق أو للمحادثة.','The app saves your response for self-review. Pronunciation and speaking are ungraded.')}</p>
  </section>;
}
