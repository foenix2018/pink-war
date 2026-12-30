// N16 — montage illustré Shaheen V3, strictement sans voix ni musique.
// The 3D original is intentionally not imported by this lightweight player.
import {EVAC_LINES,EVAC_DURATION} from './m16-evacuation-plan.js?v=91-shaheen';
export const GOELAND_ANIMATIC_SECONDS=EVAC_DURATION;
export const GOELAND_ANIMATIC_SRC=new URL('./assets/films/m16-goeland-animatic-v2.mp4?v=91-shaheen',import.meta.url).href;
export function evacuationPresentation(state,search=''){
 const q=new URLSearchParams(search);
 if(state.mission&&state.seen)return 'seen';
 // The illustrated artwork depicts both heroes in suit 6. Other equipped suits
 // and the creator capture mode retain the original animated 3D sequence.
 if(q.has('goeland3d')||q.get('capture')==='1'&&!state.mission||state.suit!==6||state.partnerSuit!==6)return 'legacy';
 return 'video';
}
export function legacyEvacuationURL(href){const u=new URL(href);u.searchParams.set('goeland3d','1');return u.href;}
export function goelandCaption(seconds){return EVAC_LINES.find(x=>seconds>=x.start&&seconds<x.end)||null;}
const timeOf=video=>Number.isFinite(video.currentTime)?Math.max(0,video.currentTime):0;
export function mountGoelandVideo(doc,{src=GOELAND_ANIMATIC_SRC,resumeAt=0,sound=true,onFinish=()=>{},onFallback=()=>{},onPosition=()=>{},stallMs=12000,now=()=>performance.now()}={}){
 const win=doc.defaultView||globalThis,$=id=>doc.getElementById(id);
 const actions=$('evac-actions'),skip=$('skip'),loading=$('loading'),progress=$('progress'),loadingText=$('loading-text'),sub=$('sub');
 const video=doc.createElement('video');video.id='pw-goeland-video';video.playsInline=true;video.setAttribute('playsinline','');video.setAttribute('webkit-playsinline','');video.setAttribute('aria-label','Le Shaheen : séquence illustrée sans voix ni musique');video.controls=false;video.preload='auto';video.disablePictureInPicture=true;
 const style=doc.createElement('style');style.textContent=`
 body.pw-goeland-video-active #world,body.pw-goeland-video-active .bar{display:none!important}
 #pw-goeland-video{position:fixed;inset:0;width:100%;height:100%;object-fit:contain;display:block;background:#050609;z-index:1;pointer-events:none}
 body.pw-goeland-video-active #evac-actions{position:fixed;top:max(10px,env(safe-area-inset-top));right:max(12px,env(safe-area-inset-right));left:auto;display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:6px;max-width:calc(100vw - 24px);z-index:11}
 body.pw-goeland-video-active #evac-actions[hidden]{display:none!important}
 body.pw-goeland-video-active #evac-actions button{position:static;min-height:44px;background:#0a101ae0;color:#f4f4f8;border:1px solid #ffffff50;border-radius:10px;padding:4px 13px;font:600 12px system-ui;cursor:pointer;touch-action:manipulation}
 body.pw-goeland-video-active #evac-actions button[hidden]{display:none}
 body.pw-goeland-video-active #sub{display:none!important}
 #pw-goeland-status{position:fixed;z-index:8;left:50%;top:50%;transform:translate(-50%,-50%);border:1px solid #ffffff35;background:#080b13dc;color:#f5f4fb;padding:12px 19px;border-radius:10px;text-align:center;max-width:86vw;pointer-events:none;font:14px/1.45 system-ui}
 #pw-goeland-status[hidden]{display:none}
 @media(orientation:portrait){body.pw-goeland-video-active #sub:not([hidden]){display:block!important;bottom:calc(50% - 28.125vw - 4.65em);width:min(90vw,600px);font-size:clamp(16px,4vw,20px);background:#060809b8;line-height:1.55;z-index:4;}body.pw-goeland-video-active #evac-actions{gap:4px}}
 `;
 const status=doc.createElement('div');status.id='pw-goeland-status';status.setAttribute('role','status');status.hidden=true;
 const button=(id,label,fn)=>{const b=doc.createElement('button');b.id=id;b.type='button';b.textContent=label;b.onclick=fn;actions.insertBefore(b,skip);return b;};
 const play=button('goeland-play','Lire',()=>requestPlay(true)),pause=button('goeland-pause','Pause',()=>pausePlayback()),ambience=button('goeland-ambience','Ambiance',()=>toggleAmbience());play.hidden=true;pause.hidden=true;
 let active=true,desired=true,awaiting=false,playing=false,forcedMute=false,localMute=!sound,epoch=0,pending=false,lastTime=-1,lastAdvance=now(),captionKey=null,seeking=Number(resumeAt)>.05,finished=false,resume=Number(resumeAt)||0,lastSaved=-1;
 const listeners=[];
 function on(target,type,fn,opts){target.addEventListener(type,fn,opts);listeners.push(()=>target.removeEventListener(type,fn,opts));}
 function message(value){status.textContent=value;status.hidden=!value;}
 function sync(){ambience.hidden=!sound;ambience.textContent=video.muted?'Activer l’ambiance':'Couper l’ambiance';ambience.setAttribute('aria-pressed',String(!video.muted));play.hidden=!awaiting&&desired;play.textContent=awaiting?'Lire': 'Reprendre';pause.hidden=!playing||!desired||awaiting;}
 function persist(force=false){const t=timeOf(video);if(!active&&!force)return;if(seeking&&t<.05&&resume>0)return;if(force||Math.abs(t-lastSaved)>=.5){lastSaved=t;try{onPosition(t);}catch{}}}
 function caption(){const l=goelandCaption(timeOf(video)),key=l?.start??null;if(key===captionKey)return;captionKey=key;sub.hidden=!l;if(l){sub.replaceChildren();const b=doc.createElement('b');b.style.color=['GHJU','GABY'].includes(l.who)?'#ff8fc2':'#80cfff';b.textContent=l.who;sub.append(b,doc.createTextNode(l.text));}}
 function release(){pending=false;video.pause();video.removeAttribute('src');video.preload='none';try{video.load();}catch{}}
 function dispose({save=true}={}){
  if(!active)return;if(save)persist(true);active=false;desired=false;++epoch;win.clearInterval(timer);for(const off of listeners)off();release();video.remove();style.remove();status.remove();play.remove();pause.remove();ambience.remove();sub.hidden=true;doc.body.classList.remove('pw-goeland-video-active');skip.onclick=null;
 }
 function fallback(reason){
  if(!active||finished)return;const t=timeOf(video);persist(true);dispose({save:false});onFallback({reason,time:t});
 }
 function finish(){
  if(!active||finished)return;finished=true;dispose({save:false});onFinish();
 }
 function requestPlay(gesture=false){
  if(!active||pending)return;desired=true;awaiting=false;lastAdvance=now();
  if(gesture&&sound&&!localMute){forcedMute=false;video.muted=false;}
  sync();if(doc.hidden)return;
  const token=++epoch;pending=true;
  let p;try{p=video.play();}catch(e){p=Promise.reject(e);}
  return Promise.resolve(p).then(()=>{
   if(!active||token!==epoch)return;pending=false;if(!desired||doc.hidden)video.pause();sync();
  },()=>{
   if(!active||token!==epoch)return;pending=false;if(!desired||doc.hidden)return;
   // iOS may forbid audible autoplay. Retry muted; if even that is refused,
   // retain the actual film and offer a touch/R1 accessible play control.
   if(!video.muted){forcedMute=true;video.muted=true;sync();return requestPlay(false);}
   awaiting=true;desired=false;loading.hidden=true;message('Appuyez sur Lire pour lancer la séquence.');sync();play.focus({preventScroll:true});
  });
 }
 function pausePlayback(){if(!active)return;desired=false;awaiting=false;++epoch;pending=false;video.pause();persist(true);message('Séquence en pause');sync();}
 function toggleAmbience(){if(!active||!sound)return;localMute=!video.muted;forcedMute=false;video.muted=localMute;sync();if(awaiting)requestPlay(true);}
 function tick(){
  if(!active)return;caption();persist();
  if(doc.hidden||!desired||awaiting){lastAdvance=now();return;}
  const t=timeOf(video);if(t>lastTime+.012){lastTime=t;lastAdvance=now();}
  // A resolved metadata request with paused media may be waiting indefinitely for a gesture.
  if(pending&&!playing&&video.paused&&video.readyState>=1&&now()-lastAdvance>2000){++epoch;pending=false;awaiting=true;desired=false;loading.hidden=true;message('Appuyez sur Lire pour lancer la séquence.');sync();play.focus({preventScroll:true});return;}
  if(now()-lastAdvance>stallMs){fallback('buffer-timeout');return;}
  if(video.buffered?.length&&progress&&!loading.hidden)try{progress.value=Math.max(.12,Math.min(.95,video.buffered.end(video.buffered.length-1)/GOELAND_ANIMATIC_SECONDS));}catch{}
 }
 on(video,'loadedmetadata',()=>{
  if(!active)return;
  if(!Number.isFinite(video.duration)||Math.abs(video.duration-GOELAND_ANIMATIC_SECONDS)>.5){fallback('duration-invalid');return;}
  if(resume>.05){seeking=true;try{video.currentTime=Math.min(GOELAND_ANIMATIC_SECONDS-.45,resume);}catch{seeking=false;}}
 });
 on(video,'seeked',()=>{seeking=false;resume=0;lastTime=timeOf(video);lastAdvance=now();caption();});
 on(video,'playing',()=>{if(!active)return;playing=true;loading.hidden=true;message('');lastAdvance=now();if(!desired||doc.hidden)video.pause();sync();});
 on(video,'waiting',()=>{if(active&&desired&&!doc.hidden){message('Chargement de la séquence…');}});
 on(video,'timeupdate',()=>{caption();persist();});
 on(video,'error',()=>{if(active&&video.error)fallback('media-error');});
 on(video,'ended',finish);
 on(doc,'visibilitychange',()=>{if(!active)return;if(doc.hidden){persist(true);++epoch;pending=false;video.pause();lastAdvance=now();}else if(desired&&!awaiting){lastAdvance=now();requestPlay(false);}});
 on(win,'pagehide',e=>{if(!active)return;persist(true);video.pause();if(!e.persisted)dispose({save:false});});
 on(win,'pageshow',e=>{if(active&&e.persisted&&desired&&!awaiting){lastAdvance=now();requestPlay(false);}});
 on(doc,'keydown',e=>{if(!active||e.repeat)return;if(e.key==='Escape'){e.preventDefault();finish();}else if((e.key==='Enter'||e.key===' ')&&!e.target?.closest?.('button,a,input')){e.preventDefault();if(awaiting||!desired)requestPlay(true);else finish();}});
 doc.body.append(style,video,status);doc.body.classList.add('pw-goeland-video-active');actions.hidden=false;sub.hidden=true;loading.hidden=false;loadingText.textContent='Chargement de l’animatique…';progress.hidden=false;progress.value=.12;
 skip.onclick=finish;skip.setAttribute('data-menu-back','');
 video.muted=!sound;video.src=src;sync();
 const timer=win.setInterval(tick,250);
 void requestPlay(false);
 return {video,play,pause,ambience,skip,finish,dispose,get active(){return active;},get awaiting(){return awaiting;},get playing(){return playing;}};
}
