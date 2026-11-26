'use client';
import { useEffect, useRef, useState } from 'react';
import { Check, Mail } from 'lucide-react';

export function CopyEmailButton({email}:{email:string}) {
  const [state,setState]=useState<'idle'|'busy'|'success'|'error'>('idle');
  const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);},[]);
  async function copy(){
    if(state==='busy')return;
    if(timer.current)clearTimeout(timer.current);
    setState('busy');
    try {
      await navigator.clipboard.writeText(email);
      setState('success');
      timer.current=setTimeout(()=>setState('idle'),6000);
    }
    catch {setState('error');}
  }
  return <>
    <button type="button" className="button contact-copy-email" onClick={copy} disabled={state==='busy'}>
      {state==='success'?<Check className="icon" aria-hidden="true"/>:<Mail className="icon" aria-hidden="true"/>}
      {state==='success'?'Copied':'Copy email'}
    </button>
    <div className="public-toast-region" aria-live="polite" aria-atomic="true">
      {state==='success'&&<p className="public-toast">Email copied.</p>}
      {state==='error'&&<div className="public-toast" role="alert"><p>Couldn’t copy the email. Select the address below.</p><input aria-label="Email address" readOnly value={email} onFocus={event=>event.currentTarget.select()}/><div className="actions" style={{marginTop:'10px'}}><a href={`mailto:${email}`}>Send email</a><button type="button" className="button button-outline" style={{minHeight:'44px',padding:'8px 14px'}} onClick={()=>setState('idle')}>Dismiss</button></div></div>}
    </div>
  </>;
}
