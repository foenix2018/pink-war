// Séquence narrative sous-titrée, sans doublage (direction validée le 29 décembre).
// Le film de fin. La rue avant l'aube, le refuge vide, le toit, le matin, le titre ; puis, après le noir, les deux pixels.
import {createTemoins,TEMOINS_DURATION} from './epilogue-temoins.js';
import {createFirstMorning,morningStoryTime,DIALOGUE_EXTENSION,MORNING_DURATION} from './m20-first-morning.js?v=gold-v3';
import {createEpilogueActes,mettreEnCarte} from './epilogue-actes.js';
import {DUREES,SONS,texteA,noirA} from './epilogue-scenario.js?v=montre-1';
import {createDoors095,DOORS,GOLD_POST_CREDIT_AUDIO} from './m20-doors-095.js?v=gold-v3';
import {createPostCredits} from './m20-post-credits.js?v=boards-1';
// Enregistrements libres : volume, durée jouée, entrée et sortie en fondu (secondes).
const SONORE=Object.freeze({
 ...Object.fromEntries(GOLD_POST_CREDIT_AUDIO.map(({name,file,len,vol})=>[name,{file,len,vol,entree:.008,sortie:.08}])),
 wind:{file:'audio/cc0-nature/amb_wind.ogg',vol:.071,len:36.4},vent:{file:'audio/cc0-nature/amb_wind.ogg',vol:.060,len:36.4,entree:2,sortie:4},
 step:{file:'audio/cc0-nature/step_gravel_1.ogg',vol:.20,len:.21},step2:{file:'audio/cc0-nature/step_gravel_2.ogg',vol:.20,len:.36},
 levier:{file:'audio/cc0-controls/power-b.wav',vol:.62,sortie:.02},arc:{file:'assets/sfx/electric-arc.mp3',vol:.10,len:.34,sortie:.12},
 refuge:{file:'assets/sfx/hangar-air-loop.mp3',vol:.10,len:13.4,entree:1.2,sortie:2},porte:{file:'audio/cc0-foley/door-creak.wav',vol:.26,sortie:.05},
 tic:{file:'audio/cc0-m00/click.mp3',vol:.22,len:.16,sortie:.05},
 bouton:{file:'audio/cc0-controls/light-a.wav',vol:.55,sortie:.02},valide:{file:'assets/sfx/server-blip.mp3',vol:.16,sortie:.05},
 marche:{file:'audio/cc0-epilogue/marche.mp3',vol:.34,len:25,entree:1.4,sortie:4},tram:{file:'audio/cc0-epilogue/tram.mp3',vol:.42,len:13.4,entree:.2,sortie:2.4},enfants:{file:'audio/cc0-epilogue/enfants.mp3',vol:.34,len:10.8,entree:.6,sortie:2.5}
});
const morningCues=[{at:.02,name:'wind',pan:0},...[.49,.96,1.51,2.03,2.51,3.0].flatMap((at,i)=>[{at,name:i%2?'step':'step2',pan:-.36},{at:at+.13,name:i%2?'step2':'step',pan:.39}])];
const REPERES={toit:morningCues,...Object.fromEntries(Object.entries(SONS).map(([k,v])=>[k,v.map(({at,nom,pan})=>({at,name:nom,pan}))]))};
function effects(getContext){
 const buffers={},playing=new Set();
 function dropBuffer(ctx){
  const n=Math.floor(ctx.sampleRate*.25),b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);
  let seed=714;for(let i=0;i<n;i++){const t=i/ctx.sampleRate;seed=(Math.imul(seed,1664525)+1013904223)>>>0;d[i]=.46*(seed/2147483648-1)*Math.exp(-t*48)+.22*Math.sin(t*530)*Math.exp(-t*28)+.10*Math.sin(t*1700)*Math.exp(-t*39);}return b;
 }let waiting=null;
 return {
  ready(){
   if(waiting)return waiting;const ctx=getContext();if(!ctx)return Promise.resolve();
   waiting=Promise.all(Object.entries(SONORE).map(async([key,{file}])=>{
    try{const res=await fetch(new URL('./'+file,import.meta.url));if(res.ok)buffers[key]=await ctx.decodeAudioData(await res.arrayBuffer());}catch{}
   }));
   return waiting;
  },
  play({name,pan}){
   const ctx=getContext();if(!ctx||ctx.state!=='running')return;
   const buffer=name==='drop'?(buffers.drop??=dropBuffer(ctx)):buffers[name];if(!buffer)return;
   try{
    const fiche=SONORE[name]||{vol:.30,len:.25},len=Math.min(fiche.len||buffer.duration,buffer.duration),vol=fiche.vol,now=ctx.currentTime;
    const source=ctx.createBufferSource(),gain=ctx.createGain(),stereo=ctx.createStereoPanner?.();
    source.buffer=buffer;source.connect(gain);gain.connect(stereo||ctx.destination);if(stereo){stereo.pan.value=pan||0;stereo.connect(ctx.destination);}
    gain.gain.setValueAtTime(.0001,now);gain.gain.linearRampToValueAtTime(vol,now+(name==='drop'?.003:fiche.entree||.03));
    if(fiche.sortie){gain.gain.setValueAtTime(vol,now+Math.max(fiche.entree||.03,len-fiche.sortie));gain.gain.linearRampToValueAtTime(.0001,now+len);}else gain.gain.setTargetAtTime(.0001,now+len*.49,Math.max(.03,len*.15));
    const off=()=>{playing.delete(source);source.disconnect();gain.disconnect();stereo?.disconnect();};
    source.onended=off;playing.add(source);source.start(now);source.stop(now+len);
   }catch{}
  },
  stop(){for(const src of playing){try{src.stop();}catch{}}playing.clear();}
 };
}
export const ACTES=Object.freeze(['rue','temoins','refuge','toit','matin','titre','pixels']);
export const TITRE=8.2;
const STYLE=`#m20-film [data-caption]{box-sizing:border-box;text-wrap:balance}
#m20-film [data-caption].is-carton{background:none;left:10%;width:80%;bottom:auto;top:50%;transform:translateY(-50%);letter-spacing:.14em;font-size:clamp(15px,2.3vw,26px);color:#efe6ea}
#m20-film [data-caption].is-radio::first-line{font-size:.72em;letter-spacing:.16em;color:#eab4cd}`;
export function createM20Film(T,{compact=false,reduced=false,gear={},getContext=()=>null,renderer=null,element=document.getElementById('m20-film')}={}){
 const audio=effects(getContext),jouer=e=>{if(!document.hidden)audio.play(e);};
 const camera=new T.PerspectiveCamera(54,2,.038,470),essai=new T.PerspectiveCamera(54,1.78,.05,470),vide=new T.Scene();vide.background=new T.Color(0);
 const fade=element.querySelector('[data-fade]'),caption=element.querySelector('[data-caption]'),title=element.querySelector('[data-title]'),loading=element.querySelector('[data-loading]');
 const style=document.createElement('style');style.textContent=STYLE;element.append(style);
 // Le film a sa propre exposition et ses ombres ; la partie retrouve les siennes à la fermeture.
 const avant=renderer?{ombres:renderer.shadowMap.enabled,courbe:renderer.toneMapping,pose:renderer.toneMappingExposure}:null;
 if(renderer){renderer.shadowMap.enabled=true;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;}
 let ready=false,disposed=false,mode='rue',time=0,lastText='',lastTon='',cue=0,morning=null,pixels=null,chamber=null;
 element.hidden=false;fade.style.opacity='1';caption.hidden=true;title.hidden=true;loading.hidden=false;
 const actes=createEpilogueActes(T,{compact,reduced,renderer}),prets=new Map(),finis=new Set();
 const temoins=createTemoins(element,{reduced});
 const FAIRE={
  temoins:()=>temoins.prepare(),
  rue:()=>actes.preparer('rue',essai),refuge:()=>actes.preparer('refuge',essai),matin:()=>actes.preparer('matin',essai),titre:()=>{},
  toit:async()=>{morning=createFirstMorning(T,{compact,reduced,gear,renderer,cue:jouer});await morning.ready;if(disposed)return;morning.tick(0,essai);await mettreEnCarte(renderer,morning.scene,essai);},
  pixels:async()=>{pixels=createDoors095(T,{compact,reduced});await pixels.ready;},
  chamber:async()=>{chamber=createPostCredits(T,{compact,reduced,reconstructionOnly:true});await chamber.ready;}
 };
 // Chaque acte se charge pendant que le précédent joue ; un acte qui échoue est sauté, le film continue.
 const preparer=nom=>{if(!prets.has(nom))prets.set(nom,Promise.resolve().then(FAIRE[nom]).then(()=>{finis.add(nom);},error=>{console.warn('Épilogue / acte sauté',nom,error);finis.add(nom);prets.set(nom,null);}));return prets.get(nom);},puis=(...noms)=>noms.reduce((p,n)=>p.then(()=>disposed?null:preparer(n)),Promise.resolve());
 // Ce qui part en mémoire et ce qui en sort quand un acte commence.
 const ENTREE={rue:()=>{puis('refuge','toit');},temoins:()=>actes.liberer('rue'),refuge:()=>{temoins.release();prets.delete('temoins');finis.delete('temoins');actes.liberer('rue');},toit:()=>{actes.liberer('refuge');preparer('matin');},matin:()=>{morning?.dispose();preparer('pixels');},titre:()=>{actes.dispose();},pixels:()=>pixels?.play(),chamber:()=>{pixels?.dispose();chamber?.play();}};
 const settled=preparer('rue').then(()=>{if(disposed)return;ready=true;loading.hidden=true;});
 void audio.ready();
 const suivant=()=>{mode=ACTES[ACTES.indexOf(mode)+1];time=0;cue=0;entre=false;};let entre=false;
 function tick(dt,ratio=2){
  camera.aspect=ratio;essai.aspect=ratio;
  if(mode!=='temoins')temoins.hide();
  if(!ready||disposed||document.hidden){return {camera,scene:vide,music:false,ended:false};}
  let view=vide,music=false,ended=false,black=1,text='',ton='',endCard=false,fini=false;
  if(!entre){
   const attente=preparer(mode);if(!finis.has(mode)){loading.hidden=false;fade.style.opacity='1';title.hidden=caption.hidden=true;lastText='';return {camera,scene:vide,music:mode==='matin'||mode==='titre',ended:false};}
   loading.hidden=true;entre=true;ENTREE[mode]?.();if(attente===null&&mode!=='titre'){if(mode==='chamber'||mode==='pixels')return {camera,scene:vide,music:false,ended:true};suivant();return {camera,scene:vide,music:false,ended:false};}
  }
  const before=time;time+=dt;
  if(mode==='rue'&&time>=43)preparer('temoins');
  if(mode==='toit'){
   const story=morningStoryTime(time);while(cue<morningCues.length&&morningCues[cue].at<=story)jouer(morningCues[cue++]);
   const s=morning.tick(dt,camera);black=s.black;view=morning.scene;
   if(s.signal)text='GAB-1 · SIGNAL ABSENT\nCAR-14 · SIGNAL ABSENT';
   if(s.dialogue){text=s.dialogue.who+' : '+s.dialogue.text;ton='is-dialogue';}
   music=story>=41.30+DIALOGUE_EXTENSION;fini=story>=MORNING_DURATION;
  }else if(mode==='temoins'){
   const s=temoins.tick(time);black=s.black;text=s.caption;ton='is-dialogue';fini=s.skip||time>=TEMOINS_DURATION;
  }else if(DUREES[mode]){
   while(cue<REPERES[mode].length&&REPERES[mode][cue].at<=time)jouer(REPERES[mode][cue++]);
   const s=actes.tick(mode,Math.min(time,DUREES[mode]),dt,camera),l=texteA(mode,time);if(s)view=s.scene;black=noirA(mode,time);
   if(l){text=l.carton?l.carton+'\n'+l.texte:l.qui+'\n'+l.texte;ton=l.carton?'is-carton':'is-radio';}
   music=mode==='matin';fini=time>=DUREES[mode];
  }else if(mode==='titre'){endCard=time>.9&&time<TITRE-1.1;music=time<TITRE-2;fini=time>=TITRE;
  }else if(mode==='pixels'){
   const s=pixels.tick(dt,camera);view=pixels.scene;black=s.black;ended=s.ended;
   while(cue<GOLD_POST_CREDIT_AUDIO.length&&GOLD_POST_CREDIT_AUDIO[cue].at<=time)jouer(GOLD_POST_CREDIT_AUDIO[cue++]);
  }else{const s=chamber.tick(dt,camera);view=chamber.scene;black=s.black;ended=s.ended;}
  fade.style.opacity=String(black);title.hidden=!endCard;
  if(lastText!==text||lastTon!==ton){caption.textContent=text;caption.hidden=!text;for(const k of ['is-dialogue','is-carton','is-radio'])caption.classList.toggle(k,k===ton);lastText=text;lastTon=ton;}
  const res={camera,scene:view,ended,music};if(fini){fade.style.opacity='1';suivant();}
  return res;
 }
 function close(resetOverlay=true){
  if(disposed)return;disposed=true;temoins.close();audio.stop();actes.dispose();morning?.dispose();pixels?.dispose();chamber?.dispose();style.remove();
  if(avant){renderer.shadowMap.enabled=avant.ombres;renderer.toneMapping=avant.courbe;renderer.toneMappingExposure=avant.pose;}
  if(!resetOverlay)return;element.hidden=true;fade.style.opacity='1';title.hidden=caption.hidden=true;loading.hidden=false;
 }
 return {tick,close,ready:settled,stats:()=>({ready,mode,time,actes:actes.stats(),first:morning?.stats()||null,post:mode==='chamber'?chamber?.stats():pixels?.stats()||null}),aller:(nom,t=0)=>puis(nom).then(()=>{mode=nom;time=t;cue=0;entre=false;})};
}
