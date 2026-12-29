import {createCampaignVoicePlayer} from './campaign-voice.js?v=1';
import {createCompanionCuePlayer} from './companion-cue-audio.js';
// Pink Wars – tactical holographic transcripts, based on the approved visual reference.
// DOM-only overlay: no added renderer, no frame-by-frame canvas uploads, and no dialogue rewrite.
import {paintCompanionPortrait} from './companion-portrait.js';
import {speakNox,stopNoxVoice} from './nox-voice.js?v=jeune-1';

const STYLESHEET='hologram-comms.css?v=radio-pages-53';
const kindOf=line=>{
 const key=String(line?.who||line?.speaker?.name||'').toLowerCase();
 if(key==='gaby'||key.includes('gab-1'))return 'gab';
 if(key==='cara'||key.includes('car-14'))return 'car';
 if(key==='ghju')return 'ghju';
 if(key==='lylu')return 'lylu';
 if(key==='nox')return 'nox';
 return 'radio';
};
const names={gab:'GAB-1',car:'CAR-14',ghju:'GHJU',lylu:'LYLU',nox:'NOX-1'};
export const commsIdentity=kindOf;
// One visual message, not another dialogue queue. The original mission clock owns speech and story.
export function radioReadingSeconds(line){
 const explicit=Number(line?.left),estimated=String(line?.text||'').length/15;
 return Number.isFinite(explicit)&&explicit>0?explicit:Math.max(7,estimated);
}
export const radioDisplaySeconds=line=>Math.max(7,radioReadingSeconds(line));
export function radioPageOffsets(total,visible,lineHeight){
 const max=Math.max(0,total-visible);
 if(max<2||visible<=0||lineHeight<=0)return [0];
 const step=Math.max(1,Math.min(visible,Math.round(visible/lineHeight)*lineHeight)),offsets=[0];
 for(let offset=step;offset<max-1;offset+=step)offsets.push(offset);
 offsets.push(max);return offsets;
}
export function radioPageIndex(clock,seconds,count){
 if(count<=1)return 0;
 return Math.min(count-1,Math.floor(Math.max(0,clock)*count/Math.max(.01,seconds)));
}
export function createHologramComms({doc=document,expanded=false,maxMessages=4,getAudioContext=()=>null,soundEnabled=()=>true}={}){
 const cues=createCompanionCuePlayer({getContext:getAudioContext,enabled:soundEnabled});
 const cast=createCampaignVoicePlayer({getContext:getAudioContext,enabled:soundEnabled});
 const root=doc.createElement('section');root.className='pw-comms';
 root.hidden=true;root.dataset.expanded=String(expanded);root.setAttribute('aria-label','Transmission holographique');
 root.setAttribute('role','region');
 root.innerHTML='<header class="pw-comms-header"><span class="pw-comms-brand">PINK WARS</span><span class="pw-comms-mark" aria-hidden="true">▰▰▰</span><span class="pw-comms-rule"></span><span class="pw-comms-status">◈ CANAL SÉCURISÉ</span><button class="pw-comms-toggle" type="button" aria-expanded="false" aria-label="Afficher les échanges précédents">▣</button></header><div class="pw-comms-transcript" aria-live="off"></div><footer class="pw-comms-footer"><span></span><b>▪　<span>■</span>　▪</b><span></span></footer>';
 const list=root.querySelector('.pw-comms-transcript'),toggle=root.querySelector('.pw-comms-toggle');
 let clock=0,hidden=false,disposed=false,leaving=false,leaveTimer=0,displaySeconds=7,readingSeconds=7;
 let words=null,offsets=[0],lastPage=-1,measureFrame=0;
 const history=[],view=doc.defaultView||globalThis;
 const compact=()=>root.dataset.expanded!=='true';
 function paintPage(){
  if(!compact()||!words||root.hidden)return;
  const page=radioPageIndex(clock,readingSeconds,offsets.length);
  if(page===lastPage)return;
  lastPage=page;words.scrollTop=offsets[page];
  toggle.textContent=offsets.length>1?`${page+1}/${offsets.length}`:'▣';
  toggle.dataset.paged=String(offsets.length>1);
  toggle.setAttribute('aria-label',offsets.length>1?`Afficher l’échange complet, page ${page+1} sur ${offsets.length}`:'Afficher les échanges précédents');
 }
 function measure(){
  measureFrame=0;
  if(disposed||!compact()||!words||root.hidden||!words.clientHeight)return;
  offsets=radioPageOffsets(words.scrollHeight,words.clientHeight,parseFloat(view.getComputedStyle(words).lineHeight));
  lastPage=-1;paintPage();
 }
 function requestMeasure(){if(!disposed&&!measureFrame)measureFrame=view.requestAnimationFrame(measure);}
 const observer=typeof view.ResizeObserver==='function'?new view.ResizeObserver(requestMeasure):null;
 observer?.observe(root);
 doc.fonts?.addEventListener?.('loadingdone',requestMeasure);
 view.addEventListener?.('resize',requestMeasure);
 // The banner arrives from the left like a text message and leaves the same way (CSS animations, replayed on demand).
 const replay=name=>{root.classList.remove('pw-comms-enter','pw-comms-bump');void root.offsetWidth;root.classList.add(name);};
 const stopLeaving=()=>{if(leaving){leaving=false;clearTimeout(leaveTimer);delete root.dataset.leaving;}};
 const styleExists=doc.querySelector('link[data-pw-hologram-comms]');
 if(!styleExists){const link=doc.createElement('link');link.rel='stylesheet';link.href='./'+STYLESHEET;link.dataset.pwHologramComms='';link.addEventListener('load',requestMeasure,{once:true});doc.head.append(link);}
 doc.body.append(root);
 function setExpanded(value){
  root.dataset.expanded=String(!!value);
  toggle.setAttribute('aria-expanded',String(!!value));
  // Opened history: land on the newest message, whatever the height of the screen.
  if(value){toggle.textContent='▣';delete toggle.dataset.paged;requestAnimationFrame(()=>{list.scrollTop=list.scrollHeight;});}
  else{lastPage=-1;requestMeasure();}
  toggle.setAttribute('aria-label',value?'Réduire la transmission':'Afficher les échanges précédents');
 }
 toggle.onclick=()=>setExpanded(root.dataset.expanded!=='true');
 function avatar(person){
  const frame=doc.createElement('div');frame.className='pw-comms-avatar';
  if(person==='gab'||person==='car'){
   const canvas=doc.createElement('canvas');canvas.width=128;canvas.height=128;canvas.setAttribute('aria-hidden','true');
   const ctx=canvas.getContext('2d');if(ctx)paintCompanionPortrait(ctx,person==='car'?'lylu':'ghju',128);
   frame.append(canvas);
  }else if(person==='ghju'||person==='lylu'){
   const image=doc.createElement('img');image.alt='';
   image.loading='lazy';image.src=person==='ghju'?'./art/updates/3663/game-ghju.webp':'./art/updates/3663/game-lylu.webp';
   frame.append(image);
  }else if(person==='nox'){
   const image=doc.createElement('img');image.alt='';image.loading='lazy';image.src='./icons/pw-character-nox-icon.webp';frame.append(image);
  }else{
   const symbol=doc.createElement('span');symbol.textContent='◈';frame.append(symbol);
  }
  return frame;
 }
 function card(line){
  const person=kindOf(line),article=doc.createElement('article');article.className='pw-comms-entry';article.dataset.person=person;
  const who=doc.createElement('div');who.className='pw-comms-name pw-comms-cut';
  who.textContent=names[person]||line?.speaker?.name||String(line?.who||'RADIO').toUpperCase();
  const stack=doc.createElement('div');stack.className='pw-comms-content';
  const stripes=doc.createElement('span');stripes.className='pw-comms-stripes';stripes.textContent='▰▰▰';stripes.setAttribute('aria-hidden','true');
  const tag=doc.createElement('div');tag.className='pw-comms-meta';tag.append(who,stripes);
  const bubble=doc.createElement('div');bubble.className='pw-comms-bubble';
  const words=doc.createElement('span');words.className='pw-comms-words pw-comms-cut';words.textContent=String(line.text||'');
  bubble.append(words);stack.append(tag,bubble);article.append(avatar(person),stack);
  return article;
 }
 function push(line){
  if(disposed||!line)return;
  if(kindOf(line)==='nox'){cast.stop();cues.stop();}else {stopNoxVoice();}
  if(kindOf(line)!=='nox'&&!cast.play(line))cues.play(line,{duration:Math.min(.9,Math.max(.35,String(line.text||'').length/65))});
  else if(kindOf(line)!=='nox')cues.stop();
  if(kindOf(line)==='nox'&&soundEnabled())speakNox(line.text,{interrupt:false});
  history.push({who:line.who,speaker:line.speaker,text:String(line.text||'')});
  if(history.length>Math.max(2,maxMessages))history.shift();
  const elem=card(line);list.append(elem);words=elem.querySelector('.pw-comms-words');offsets=[0];lastPage=-1;displaySeconds=radioDisplaySeconds(line);readingSeconds=radioReadingSeconds(line);
  if(doc.defaultView?.CustomEvent)doc.dispatchEvent(new doc.defaultView.CustomEvent('pw-journal-radio',{detail:{name:elem.querySelector('.pw-comms-name')?.textContent,text:String(line.text||'')}}));
  while(list.children.length>Math.max(2,maxMessages))list.firstElementChild.remove();
  const wasShown=!root.hidden&&!leaving;stopLeaving();root.hidden=false;clock=0;hidden=false;
  replay(wasShown?'pw-comms-bump':'pw-comms-enter');requestMeasure();
  if(root.dataset.expanded==='true')list.scrollTop=list.scrollHeight;
 }
 function update(dt,{xr=false,hidden:forceHidden=false}={}){
  if(disposed)return;
  if(forceHidden||!soundEnabled()){cues.stop();cast.stop();stopNoxVoice();}
  if(!forceHidden&&!xr&&dt>0)clock+=Math.min(.1,dt);
  hidden=!!xr||!!forceHidden||(compact()&&clock>displaySeconds);
  const gone=hidden||history.length===0;
  if(!gone){const wasHidden=root.hidden;stopLeaving();root.hidden=false;if(wasHidden)requestMeasure();paintPage();return;}
  // Out of the way at once for VR or an explicit hide; otherwise slide back out to the left first.
  if(xr||forceHidden||history.length===0){stopLeaving();root.hidden=true;return;}
  if(root.hidden||leaving)return;
  leaving=true;root.dataset.leaving='true';
  leaveTimer=setTimeout(()=>{leaving=false;delete root.dataset.leaving;root.hidden=true;},300);
 }
 function clear(){cues.stop();cast.stop();stopNoxVoice();history.length=0;list.replaceChildren();clock=0;words=null;offsets=[0];lastPage=-1;stopLeaving();root.hidden=true;setExpanded(expanded);}
 function dispose(){if(disposed)return;disposed=true;clear();observer?.disconnect();if(measureFrame)view.cancelAnimationFrame(measureFrame);doc.fonts?.removeEventListener?.('loadingdone',requestMeasure);view.removeEventListener?.('resize',requestMeasure);cues.dispose();cast.dispose();root.remove();}
 setExpanded(expanded);
 return {root,push,update,clear,dispose,preloadAudio:cues.preload,setExpanded,get count(){return history.length;},get expanded(){return root.dataset.expanded==='true';}};
}
