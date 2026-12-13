import {createFilmSurfacePack} from './m20-film-detail.js?v=hd-1';
import {createFirstMorning} from './m20-first-morning.js?v=modeles-1';
import {createPostCredits} from './m20-post-credits.js?v=modeles-1';
const samples={contact:'electric-arc.mp3',motor:'server-fans-loop.mp3',door:'factory-machinery-loop.mp3',trace:'welding-crackle.mp3'};
function effects(getContext){
 const buffers={},playing=new Set();let waiting=null;
 return {
  ready(){
   if(waiting)return waiting;const ctx=getContext();if(!ctx)return Promise.resolve();
   waiting=Promise.all(Object.entries(samples).map(async([key,file])=>{
    try{const res=await fetch(new URL('./assets/sfx/'+file,import.meta.url));if(res.ok)buffers[key]=await ctx.decodeAudioData(await res.arrayBuffer());}catch{}
   }));
   return waiting;
  },
  play({name,pan}){
   const ctx=getContext(),buffer=buffers[name];if(!ctx||ctx.state!=='running'||!buffer)return;
   try{
    const len={contact:.24,motor:3.2,door:1.75,trace:1.24}[name],vol={contact:.11,motor:.076,door:.089,trace:.042}[name],now=ctx.currentTime;
    const source=ctx.createBufferSource(),gain=ctx.createGain(),stereo=ctx.createStereoPanner?.();
    source.buffer=buffer;source.connect(gain);gain.connect(stereo||ctx.destination);if(stereo){stereo.pan.value=pan;stereo.connect(ctx.destination);}
    gain.gain.setValueAtTime(.0001,now);gain.gain.linearRampToValueAtTime(vol,now+.03);
    gain.gain.setTargetAtTime(.0001,now+len*.49,Math.max(.03,len*.15));
    const off=()=>{playing.delete(source);source.disconnect();gain.disconnect();stereo?.disconnect();};
    source.onended=off;playing.add(source);source.start(now);source.stop(now+len);
   }catch{}
  },
  stop(){for(const src of playing){try{src.stop();}catch{}}playing.clear();}
 };
}
export function createM20Film(T,{compact=false,reduced=false,gear={},getContext=()=>null,element=document.getElementById('m20-film')}={}){
 const audio=effects(getContext);
 const camera=new T.PerspectiveCamera(54,2,.038,470);
 const fade=element.querySelector('[data-fade]'),caption=element.querySelector('[data-caption]'),title=element.querySelector('[data-title]'),loading=element.querySelector('[data-loading]');
 let ready=false,disposed=false,mode='loading',time=0,lastText='';
 element.hidden=false;fade.style.opacity='1';caption.hidden=true;title.hidden=true;loading.hidden=false;
 const detail=createFilmSurfacePack(T,{compact});
 const morning=createFirstMorning(T,{compact,reduced,gear,detail});
 const pixels=createPostCredits(T,{compact,reduced,detail,cue:e=>{if(!document.hidden)audio.play(e);}});
 const settled=Promise.allSettled([morning.ready,pixels.ready]).then(()=>{if(!disposed){ready=true;loading.hidden=true;mode='morning';}});
 void audio.ready();
 function tick(dt,ratio=2){
  camera.aspect=ratio;
  if(!ready||document.hidden)return {camera,scene:mode==='pixels'?pixels.scene:morning.scene,music:false,ended:false};
  let view,music=false,ended=false,black=1,text='',endCard=false;
  if(mode==='morning'){
   time+=dt;const s=morning.tick(dt,camera);black=s.black;endCard=s.title;
   if(s.signal){text='GAB-1 · SIGNAL ABSENT\nCAR-14 · SIGNAL ABSENT';}
   if(s.dialogue){text=(text?text+'\n\n':'')+s.dialogue.who+' : '+s.dialogue.text;}
   music=time>=39.7&&time<49.2;view=morning.scene;
   if(s.done){pixels.play();time=0;mode='pixels';black=1;endCard=false;text='';music=false;}
  }else{
   time+=dt;const s=pixels.tick(dt,camera);view=pixels.scene;black=s.black;ended=s.ended;
  }
  fade.style.opacity=String(black);title.hidden=!endCard;
  if(lastText!==text){caption.textContent=text;caption.hidden=!text;lastText=text;}
  return{camera,scene:view,ended,music};
 }
 function close(resetOverlay=true){
  if(disposed)return;disposed=true;audio.stop();morning.dispose();pixels.dispose();detail.dispose();if(!resetOverlay)return;element.hidden=true;
  fade.style.opacity='1';title.hidden=caption.hidden=true;loading.hidden=false;
 }
 return {tick,close,ready:settled,stats:()=>({ready,mode,time,first:morning.stats(),post:pixels.stats()})};
}
