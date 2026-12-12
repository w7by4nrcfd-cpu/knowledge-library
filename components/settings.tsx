'use client';
import {useRef,useState,type FormEvent} from 'react';
import {Cloud,Download,Sun,Upload} from 'lucide-react';
import type {useHistory} from '../lib/use-history';
import {pack,unpack} from '../lib/persistence';
import type {Translate} from './quiz';

export function Settings({history,t,theme,setTheme,language,setLanguage}:{history:ReturnType<typeof useHistory>;t:Translate;theme:string;
  setTheme:(value:'light'|'dark')=>void;language:string;setLanguage:(value:'ar'|'en')=>void}) {
  const [notice,setNotice]=useState('');
  const [authMessage,setAuthMessage]=useState('');
  const [waiting,setWaiting]=useState(false);
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [create,setCreate]=useState(false);
  const [includeGuest,setIncludeGuest]=useState(false);
  const picker=useRef<HTMLInputElement>(null);
  async function auth(event:FormEvent) {
    event.preventDefault();
    const client=history.cloud;
    if(!client||waiting) return;
    setWaiting(true);setAuthMessage('');
    try {
      const {data,error}=create?await client.auth.signUp({email,password,options:{emailRedirectTo:window.location.origin}}):
        await client.auth.signInWithPassword({email,password});
      if(error) {setAuthMessage(t('تعذّر إكمال العملية. تحقق من البيانات أو إعدادات الحساب.','Authentication failed. Check your details or account configuration.'));return;}
      setPassword('');
      setAuthMessage(data.session?t('تم تسجيل الدخول.','Signed in.'):t('تحقق من بريدك لتأكيد الحساب، ثم عد لتسجيل الدخول.','Confirm your account by email, then return to sign in.'));
    } catch {setAuthMessage(t('تعذّر الاتصال بخدمة الحسابات.','Could not connect to the account service.'));}
    finally {setWaiting(false);}
  }
  function backup() {
    const url=URL.createObjectURL(new Blob([pack(history.events)],{type:'application/json'}));
    const link=document.createElement('a');link.href=url;link.download='english-academy-progress.json';link.click();
    window.setTimeout(()=>URL.revokeObjectURL(url),1000);
    setNotice(t('أُعدّت نسخة تقدمك للتنزيل.','Your progress backup is ready to download.'));
  }
  return <>
      <section className="panel"><div className="button-row"><span className="icon-bubble lavender"><Sun size={20}/></span><h2>{t('اللغة والمظهر','Language and appearance')}</h2></div>
        <div className="setting-row spread"><strong>{t('اللغة','Language')}</strong><div className="segment"><button aria-pressed={language==='ar'} onClick={()=>setLanguage('ar')}>العربية</button><button aria-pressed={language==='en'} onClick={()=>setLanguage('en')}>English</button></div></div>
        <div className="setting-row spread"><strong>{t('المظهر','Theme')}</strong><div className="segment"><button aria-pressed={theme==='light'} onClick={()=>setTheme('light')}>{t('نهاري','Light')}</button><button aria-pressed={theme==='dark'} onClick={()=>setTheme('dark')}>{t('ليلي','Dark')}</button></div></div>
      </section>
    {history.cloud&&<section className="panel"><div className="button-row"><span className="icon-bubble mint"><Cloud size={20}/></span><h2>{t('الحساب والمزامنة','Account and sync')}</h2></div>
        {history.user?<><p dir="ltr">{history.user.email}</p><div className="button-row">
            <button className="btn secondary" onClick={()=>history.retry()}>{t('مزامنة الآن','Sync now')}</button>
            <button className="btn secondary" onClick={async()=>{const {error}=await history.cloud!.auth.signOut({scope:'local'});if(error)setAuthMessage(t('تعذر تسجيل الخروج.','Could not sign out.'));}}>{t('تسجيل الخروج','Sign out')}</button></div>
            {history.read().length>0&&<label className="setting-row"><input type="checkbox" checked={includeGuest} onChange={e=>setIncludeGuest(e.target.checked)}/>
              {t('أريد دمج سجل الضيف على هذا الجهاز','Merge the guest history from this device')}
              <button className="btn secondary" disabled={!includeGuest} onClick={()=>{history.importEvents(history.read());setIncludeGuest(false);setAuthMessage(t('دُمج سجل الضيف.','Guest history merged.'));}}>{t('دمج','Merge')}</button></label>}
          </>:<form className="auth-form" onSubmit={auth}>
            <label>{t('البريد الإلكتروني','Email')}<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label>
            <label>{t('كلمة المرور','Password')}<input type="password" autoComplete={create?'new-password':'current-password'} minLength={8} required value={password} onChange={e=>setPassword(e.target.value)}/></label>
            <button className="btn primary" disabled={waiting} type="submit">{create?t('إنشاء حساب','Create account'):t('تسجيل الدخول','Sign in')}</button>
            <button className="btn secondary" type="button" onClick={()=>setCreate(!create)}>{create?t('لدي حساب','I have an account'):t('إنشاء حساب جديد','Register a new account')}</button></form>}
        {authMessage&&<p role="status" className="muted small">{authMessage}</p>}
      </section>}
      <details className="panel"><summary>{t('نسخة من تقدّمك','Progress backup')}</summary><div className="backup-actions">
        <p className="muted">{t('صدّر سجلك أو ادمجه من نسخة سابقة. قد يحتوي الملف على نصوص إجاباتك.','Export your history or merge an earlier backup. The file may include your written responses.')}</p>
        <input hidden ref={picker} type="file" accept="application/json,.json" onChange={async e=>{
          const file=e.target.files?.[0];
          e.target.value='';
          if(!file) return;
          try {if(file.size>20_000_000) throw new Error('Size');history.importEvents(unpack(await file.text()));setNotice(t('دُمجت النسخة بنجاح.','Backup merged successfully.'));}
          catch {setNotice(t('تعذّر قراءة الملف. اختر نسخة JSON صالحة من الأكاديمية.','Could not read the file. Choose a valid Academy JSON backup.'));}
        }}/>
        <div className="button-row"><button className="btn primary" onClick={backup}><Download size={17}/>{t('تصدير','Export')}</button>
          <button className="btn secondary" onClick={()=>picker.current?.click()}><Upload size={17}/>{t('استيراد','Import')}</button></div>
      </div></details>
    {notice&&<p className="feedback positive" role="status">{notice}</p>}
  </>;
}
