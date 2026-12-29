import {ORDRE_FILM_LINES} from './m19-ordre-cinematic.js';
export const ORDRE_ANIMATIC_SECONDS=84.291667;
export const ORDRE_ANIMATIC_LEAD=1.30;
export const ORDRE_ANIMATIC_SRC=new URL('./assets/films/m19-ordre-animatic-v2.mp4',import.meta.url).href;
const POSTER=new URL('./assets/films/m19-ordre-animatic-poster.jpg',import.meta.url).href;
export function ordreAnimaticCaption(seconds){
 const t=Number(seconds)-ORDRE_ANIMATIC_LEAD;
 return ORDRE_FILM_LINES.find(c=>t>=c.at&&t<c.end)??null;
}
// HTML video rather than a GPU scene while the authored illustrated film
// runs. Media time is the sole clock; waiting for data cannot finish a visit.
export function mountOrdreAnimatic(doc,{onFinish=()=>{},onSkip=()=>{},onPause=()=>{},src=ORDRE_ANIMATIC_SRC,poster=POSTER,captionFor=ordreAnimaticCaption,duration=ORDRE_ANIMATIC_SECONDS,label="Séquence : confrontation avec ORDRE"}={}){
 const root=doc.createElement('section');root.id='pw-ordre-animatic';root.hidden=true;
 root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label',label);
 const style=doc.createElement('style');style.textContent=`
 #pw-ordre-animatic{position:fixed;inset:0;z-index:91;background:#030509;color:#eff4fa;display:grid;place-items:center;overflow:hidden;font:14px/1.45 system-ui,sans-serif}
 #pw-ordre-animatic[hidden]{display:none}
 body.pw-ordre-cutscene-active #use,body.pw-ordre-cutscene-active header,body.pw-ordre-cutscene-active #m02-touch-controls,body.pw-ordre-cutscene-active #state,body.pw-ordre-cutscene-active #panel,body.pw-ordre-cutscene-active #reticle,body.pw-ordre-cutscene-active #combat-hud{display:none!important}
 #pw-ordre-animatic .screen{width:min(100vw,177.7778vh);aspect-ratio:16/9;position:relative;overflow:hidden;align-self:center}
 #pw-ordre-animatic video{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:contain;pointer-events:none}
 #pw-ordre-animatic .actions{position:absolute;top:max(env(safe-area-inset-top),8px);right:max(env(safe-area-inset-right),12px);display:flex;gap:8px;z-index:2}
 #pw-ordre-animatic button{touch-action:manipulation;min-height:40px;padding:8px 13px;border:1px solid #6a7485;border-radius:12px;background:#111720dc;color:#f0f3f6;font:600 12px system-ui}
 #pw-ordre-animatic .status{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);padding:13px 22px;background:#080b13dc;border:1px solid #657487;border-radius:12px;text-align:center;z-index:2;max-width:85%}
 #pw-ordre-animatic .status[hidden],#pw-ordre-animatic button[hidden],#pw-ordre-animatic .mobile-caption[hidden]{display:none}
 #pw-ordre-animatic .mobile-caption{display:none;position:absolute;top:calc(50% + min(23vw,13vh) + 32px);width:min(90vw,600px);text-align:center;line-height:1.55;font-size:clamp(16px,4.2vw,20px);padding:0 12px;box-sizing:border-box}
 #pw-ordre-animatic .mobile-caption strong{display:block;letter-spacing:.13em;font-size:.8em;margin:0 0 7px;font-weight:800}
 @media(orientation:portrait){#pw-ordre-animatic .screen{width:100vw;aspect-ratio:1280/600;align-self:center;transform:translateY(-42px)}#pw-ordre-animatic .mobile-caption{display:block;top:calc(50% + 17vw + 16px)}#pw-ordre-animatic .actions{gap:5px}}
 `;
 const screen=doc.createElement('div');screen.className='screen';
 const video=doc.createElement('video');video.playsInline=true;video.setAttribute('playsinline','');video.setAttribute('webkit-playsinline','');video.controls=false;video.preload='none';video.disablePictureInPicture=true;video.setAttribute('aria-label',label+' — sans paroles prononcées');screen.append(video);
 const bar=doc.createElement('div');bar.className='actions';
 const button=(label,fn)=>{const b=doc.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;bar.append(b);return b;};
 const soundButton=button('Ambiance',()=>{if(!active||!soundEnabled)return;forcedMute=false;video.muted=false;soundButton.hidden=true;void attemptPlay();});
 const pauseButton=button('Pause',()=>onPause());
 const skipButton=button('Passer',()=>onSkip());skipButton.setAttribute('data-menu-back','');
 const status=doc.createElement('div');status.className='status';status.setAttribute('role','status');
 const caption=doc.createElement('div');caption.className='mobile-caption';caption.setAttribute('aria-live','off');const speaker=doc.createElement('strong'),text=doc.createElement('span');caption.append(speaker,text);
 root.append(style,screen,caption,status,bar);doc.body.append(root);
 let active=false,epoch=0,state='idle',pending=false,desired=false,soundEnabled=true,forcedMute=false,lastMedia=-1,stall=0,captionKey=null;
 let fallbackTime=0;
 const setStatus=(value)=>{status.textContent=value;status.hidden=!value;};
 const mediaTime=()=>Number.isFinite(video.currentTime)?Math.max(0,video.currentTime):0;
 function release(){pending=false;video.pause();video.removeAttribute('src');video.removeAttribute('poster');video.preload='none';try{video.load();}catch{}}
 function fallback(){if(!active||state==='fallback'||state==='ended')return;fallbackTime=mediaTime();state='fallback';active=false;++epoch;release();root.hidden=true;doc.body.classList.remove('pw-ordre-cutscene-active');}
 function attemptPlay(){
  if(!active||pending||!desired||state==='ended')return Promise.resolve();
  const token=epoch;pending=true;
  let result;try{result=video.play();}catch(e){result=Promise.reject(e);}
  return Promise.resolve(result).then(()=>{
   if(token!==epoch||!active)return;pending=false;if(!desired)video.pause();
  },()=>{
   if(token!==epoch||!active)return;pending=false;if(!desired)return;
   if(!video.muted){forcedMute=true;video.muted=true;soundButton.hidden=!soundEnabled;return attemptPlay();}
   fallback();
  });
 }
 video.addEventListener('playing',()=>{if(active){state='playing';setStatus('');if(!desired)video.pause();}});
 video.addEventListener('waiting',()=>{if(active&&desired){state='buffering';setStatus('Chargement de la séquence…');}});
 video.addEventListener('error',()=>{if(active&&video.error)fallback();});
 video.addEventListener('ended',()=>{if(!active||state==='ended')return;state='ended';onFinish();});
 function hide(){active=false;++epoch;desired=false;state='idle';fallbackTime=0;release();root.hidden=true;captionKey=null;doc.body.classList.remove('pw-ordre-cutscene-active');}
 return {root,video,pauseButton,start({sound=true}={}){
   hide();active=true;state='loading';desired=true;soundEnabled=!!sound;forcedMute=false;lastMedia=0;stall=0;caption.hidden=true;soundButton.hidden=true;
   video.muted=!soundEnabled;video.poster=poster;video.preload='auto';video.src=src;root.hidden=false;doc.body.classList.add('pw-ordre-cutscene-active');setStatus('Ouverture du canal de projection…');void attemptPlay();
  },
  update({advance=true,sound=true,elapsed=0}={}){
   if(!active)return {state,time:fallbackTime};
   const t=mediaTime();desired=!!advance;soundEnabled=!!sound;video.muted=!soundEnabled||forcedMute;soundButton.hidden=!soundEnabled||!forcedMute;
   if(!advance){video.pause();stall=0;}
   else{
    if(video.paused&&!video.ended&&!pending)void attemptPlay();
    if(t>lastMedia+.012){lastMedia=t;stall=0;}else stall+=Math.min(.25,Math.max(0,Number(elapsed)||0));
    if(stall>12){fallback();return {state,time:fallbackTime};}
   }
   const line=captionFor(t),key=line?.id??'';
   if(key!==captionKey){captionKey=key;caption.hidden=!line;speaker.textContent=line?.speaker??'';speaker.style.color=line?.speaker==='LYLU'?'#86bfff':line?.speaker==='GHJU'?'#ff91c0':'#ff829e';text.textContent=line?.text??'';}
   return {state,time:t,duration};
  },
  get state(){return state;},hide,dispose(){hide();root.remove();}
 };
}
