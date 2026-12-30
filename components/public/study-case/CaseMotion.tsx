'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {Pause,Play} from 'lucide-react';
import {hasPaletteProgress, type CaseMotionConfig} from '@/lib/case-motion';

// Scrolling past interrupts play() and strict browsers block autoplay; neither means the file is broken.
const cannotPlay=(reason:unknown)=>!(reason instanceof DOMException&&['AbortError','NotAllowedError'].includes(reason.name));

function MotionPlayer({motion}:{motion:CaseMotionConfig}){
  const section=useRef<HTMLElement>(null),video=useRef<HTMLVideoElement>(null);
  const visible=useRef(false),reduced=useRef(false),userPaused=useRef(false);
  const [failed,setFailed]=useState(false);
  const [paused,setPaused]=useState(false);
  const [step,setStep]=useState(0);
  const paletteProgress=hasPaletteProgress(motion);
  const syncPlayback=useCallback(async()=>{
    const player=video.current;if(!player)return;
    if(visible.current&&!document.hidden&&!reduced.current&&!userPaused.current){
      if(!player.getAttribute('src')){
        const small=matchMedia('(max-width: 640px)');
        player.src=small.matches&&motion.mobileVideo?motion.mobileVideo:motion.video;
        player.load();
      }
      try{await player.play();setPaused(false);}catch(reason){setPaused(true);if(cannotPlay(reason))setFailed(true);}
    }else{
      player.pause();
      setPaused(true);
    }
  },[motion.video,motion.mobileVideo]);
  useEffect(()=>{
    const player=video.current,root=section.current;if(!player||!root)return;
    let disposed=false,loaded=false;
    const preference=matchMedia('(prefers-reduced-motion: reduce)'),small=matchMedia('(max-width: 640px)');
    const saveData=(navigator as Navigator&{connection?:{saveData?:boolean}}).connection?.saveData===true;
    reduced.current=preference.matches||saveData;
    if(reduced.current){userPaused.current=true;setPaused(true);}
    function source(){if(loaded)return;loaded=true;player!.src=small.matches&&motion.mobileVideo?motion.mobileVideo:motion.video;player!.load();}
    async function play(){source();try{await player!.play();if(!disposed)setPaused(false);}catch(reason){if(!disposed){setPaused(true);if(cannotPlay(reason))setFailed(true);}}}
    function sync(){if(visible.current&&!document.hidden&&!reduced.current&&!userPaused.current)void play();else{player!.pause();if(!disposed)setPaused(true);}}
    const loadObserver=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)&&!reduced.current&&!userPaused.current){source();loadObserver.disconnect();}},{rootMargin:'160px'});
    const playObserver=new IntersectionObserver(entries=>{visible.current=entries[0].intersectionRatio>=.2;sync();},{threshold:[0,.2]});
    const preferenceChanged=()=>{reduced.current=preference.matches||saveData;if(reduced.current)userPaused.current=true;sync();};
    const formatChanged=()=>{if(loaded){loaded=false;source();sync();}};
    loadObserver.observe(root);playObserver.observe(root);document.addEventListener('visibilitychange',sync);preference.addEventListener('change',preferenceChanged);small.addEventListener('change',formatChanged);
    return()=>{disposed=true;loadObserver.disconnect();playObserver.disconnect();document.removeEventListener('visibilitychange',sync);preference.removeEventListener('change',preferenceChanged);small.removeEventListener('change',formatChanged);player.pause();player.removeAttribute('src');player.load();};
  },[motion.video,motion.mobileVideo]);
  function togglePlayback(){
    userPaused.current=!userPaused.current;
    if(!userPaused.current&&reduced.current)reduced.current=false;
    void syncPlayback();
  }
  return <section ref={section} className="case-motion" aria-label={motion.title||'Project walkthrough'}>
    <header className="case-motion-header">
      <h2>{motion.title||'See the workflow in motion.'}</h2>
      <button type="button" className="case-motion-toggle" aria-pressed={paused} aria-label={paused?'Play workflow preview':'Pause workflow preview'} onClick={togglePlayback}>
        {paused?<Play className="icon" aria-hidden="true"/>:<Pause className="icon" aria-hidden="true"/>}
        <span>{paused?'Play preview':'Pause'}</span>
      </button>
    </header>
    <div className={`case-motion-frame${motion.mobileVideo?' case-motion-frame--mobile':''}`}>
      {motion.poster&&<picture className="case-motion-poster">{motion.mobilePoster&&<source media="(max-width:640px)" srcSet={motion.mobilePoster}/>}<img src={motion.poster} alt="" aria-hidden="true" loading="lazy"/></picture>}
      <video ref={video} muted loop playsInline preload="none" style={{opacity:failed?0:1}} aria-label={motion.title||'Project walkthrough'} onTimeUpdate={paletteProgress?event=>setStep(Math.min(3,Math.floor(event.currentTarget.currentTime/3))):undefined} onLoadedMetadata={()=>setStep(0)} onPlaying={()=>{setFailed(false);setPaused(false);}} onPause={()=>setPaused(true)} onError={()=>setFailed(true)}/>
      {paletteProgress&&<div className="case-motion-progress" aria-hidden="true">{[0,1,2,3].map(index=><span key={index} className={index<=step?'is-active':undefined}/>)}</div>}
    </div>
    {failed&&<p className="case-loading-status" role="status" style={{marginTop:12,marginBottom:0}}>Video preview is unavailable right now; showing static frame instead.</p>}
  </section>;
}
export function CaseMotion({motion,portal=false}:{motion:CaseMotionConfig|null;portal?:boolean}){
  const [slot,setSlot]=useState<Element|null>(null);
  useEffect(()=>{if(portal)setSlot(document.querySelector('[data-cms-motion-slot]'));},[portal]);
  if(!motion)return null;
  return portal?(slot?createPortal(<MotionPlayer motion={motion}/>,slot):null):<MotionPlayer motion={motion}/>;
}
