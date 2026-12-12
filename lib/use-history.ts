'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import {createClient, type User} from '@supabase/supabase-js';
import {historyKey,pack,unpack,validEntry} from './persistence';
import {makeEntry,merge,type History,type NewEntry} from './learning';

const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const cloud=url && /^https?:\/\//.test(url) && key?.startsWith('sb_publishable_') ? createClient(url,key) : undefined;
export function useHistory() {
  const [events,setEvents]=useState<History>([]);
  const [user,setUser]=useState<User|null>(null);
  const [ready,setReady]=useState(false);
  const [status,setStatus]=useState<'local'|'syncing'|'synced'|'offline'|'storage'>('local');
  const [revision,setRevision]=useState(0);
  const identity=useRef<string|undefined>(undefined);
  const local=useRef<History>([]);
  const seen=useRef<Set<string>>(new Set());
  const sawCloud=useRef(false);

  const read=useCallback((id?:string)=>{
    try {return unpack(window.localStorage.getItem(historyKey(id)));}
    catch {setStatus('storage');return [];}
  },[]);
  const commit=useCallback((next:History)=>{
    local.current=next;
    setEvents(next);
    try {window.localStorage.setItem(historyKey(identity.current),pack(next));}
    catch {setStatus('storage');}
  },[]);
  useEffect(()=>{
    function switchProfile(person:User|null) {
      if(identity.current!==person?.id) {
        identity.current=person?.id;
        seen.current=new Set();
        sawCloud.current=false;
        const saved=read(person?.id);
        local.current=saved;
        setEvents(saved);
        setStatus(person?'syncing':'local');
      }
      setUser(person);
      setReady(true);
    }
    const guest=read();
    local.current=guest;
    setEvents(guest);
    if(!cloud) {setReady(true);return;}
    const subscription=cloud.auth.onAuthStateChange((_event,session)=>switchProfile(session?.user??null));
    return ()=>subscription.data.subscription.unsubscribe();
  },[read]);

  useEffect(()=>{
    function reload(event:StorageEvent) {
      if(event.key===historyKey(identity.current)&&event.newValue) {
        const combined=merge(local.current,read(identity.current));
        if(combined.length===local.current.length) return;
        commit(combined);
        setRevision(n=>n+1);
      }
    }
    const wake=()=>setRevision(n=>n+1);
    window.addEventListener('storage',reload);
    window.addEventListener('online',wake);
    window.addEventListener('focus',wake);
    return ()=>{
      window.removeEventListener('storage',reload);
      window.removeEventListener('online',wake);
      window.removeEventListener('focus',wake);
    };
  },[commit,read]);

  useEffect(()=>{
    if(!user||!cloud||!ready) return;
    let cancelled=false;
    const client=cloud,id=user.id;
    const active=()=>!cancelled&&identity.current===id;
    const timer=window.setTimeout(async()=>{
      if(!active()) return;
      setStatus('syncing');
      try {
        if(!navigator.onLine) throw new Error('offline');
        const incoming:History=[];
        // Always pull on focus/retry so an open session picks up another device's work.
        for(let offset=0;;offset+=500) {
          const {data,error}=await client.from('academy_events').select('payload').eq('user_id',id)
            .order('event_id').range(offset,offset+499);
          if(!active()) return;
          if(error) throw error;
          incoming.push(...data.map(row=>row.payload).filter(validEntry));
          if(data.length<500) break;
        }
        if(!active()) return;
        for(const event of incoming) seen.current.add(event.id);
        if(incoming.some(event=>!local.current.some(x=>x.id===event.id))) commit(merge(local.current,incoming));
        const pending=local.current.filter(event=>!seen.current.has(event.id));
        for(let i=0;i<pending.length;i+=100) {
          const batch=pending.slice(i,i+100);
          const {error}=await client.from('academy_events').upsert(batch.map(event=>({user_id:id,event_id:event.id,payload:event})),
            {onConflict:'user_id,event_id',ignoreDuplicates:true});
          if(!active()) return;
          if(error) throw error;
          for(const event of batch) seen.current.add(event.id);
        }
        sawCloud.current=true;
        if(active()) setStatus('synced');
      } catch {
        if(active()) setStatus('offline');
      }
    },sawCloud.current?500:0);
    return ()=>{cancelled=true;window.clearTimeout(timer);};
  },[commit,ready,revision,user]);

  const add=useCallback((data:NewEntry)=>{
    commit(merge(read(identity.current),local.current,[makeEntry(data)]));
    setRevision(n=>n+1);
  },[commit,read]);
  const importEvents=useCallback((imported:History)=>{
    commit(merge(read(identity.current),local.current,imported));
    setRevision(n=>n+1);
  },[commit,read]);
  return {events,user,ready,status,add,importEvents,cloud,read,retry:()=>setRevision(n=>n+1)};
}
