import {createFirstMorning,morningStoryTime,DIALOGUE_EXTENSION} from './m20-first-morning.js?v=boards-1-pas-casques-1-vesper1-sans-tours-ombres-apres-ordre-dialogue-1';
import {createDoors095,DOORS} from './m20-doors-095.js?v=boards-1';
import {createPostCredits} from './m20-post-credits.js?v=boards-1';
const samples={doors:'assets/sfx/pw-doors-095-blackout.mp3',wind:'audio/cc0-nature/amb_wind.ogg',step:'audio/cc0-nature/step_gravel_1.ogg',step2:'audio/cc0-nature/step_gravel_2.ogg'};
const morningCues=[{at:.02,name:'wind',pan:0},...[.49,.96,1.51,2.03,2.51,3.0].flatMap((at,i)=>[{at,name:i%2?'step':'step2',pan:-.36},{at:at+.13,name:i%2?'step2':'step',pan:.39}])];
function effects(getContext){
 const buffers={},playing=new Set();
 function dropBuffer(ctx){
  const n=Math.floor(ctx.sampleRate*.25),b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);
  let seed=714;for(let i=0;i<n;i++){const t=i/ctx.sampleRate;seed=(Math.imul(seed,1664525)+1013904223)>>>0;d[i]=.46*(seed/2147483648-1)*Math.exp(-t*48)+.22*Math.sin(t*530)*Math.exp(-t*28)+.10*Math.sin(t*1700)*Math.exp(-t*39);}return b;
 }let waiting=null;
 return {
  ready(){
   if(waiting)return waiting;const ctx=getContext();if(!ctx)return Promise.resolve();
   waiting=Promise.all(Object.entries(samples).map(async([key,file])=>{
    try{const res=await fetch(new URL('./'+file,import.meta.url));if(res.ok)buffers[key]=await ctx.decodeAudioData(await res.arrayBuffer());}catch{}
   }));
   return waiting;
  },
  play({name,pan}){
   const ctx=getContext();if(!ctx||ctx.state!=='running')return;
   const buffer=name==='drop'?(buffers.drop??=dropBuffer(ctx)):buffers[name];if(!buffer)return;
   try{
    const len={doors:buffer.duration,drop:.25,wind:36.4,step:.21,step2:.36}[name],vol={doors:.94,drop:.30,wind:.071,step:.20,step2:.20}[name],now=ctx.currentTime;
    const source=ctx.createBufferSource(),gain=ctx.createGain(),stereo=ctx.createStereoPanner?.();
    source.buffer=buffer;source.connect(gain);gain.connect(stereo||ctx.destination);if(stereo){stereo.pan.value=pan;stereo.connect(ctx.destination);}
    gain.gain.setValueAtTime(.0001,now);gain.gain.linearRampToValueAtTime(vol,now+(name==='drop'?.003:.03));
    if(name==='doors'){gain.gain.setValueAtTime(vol,now+Math.max(.03,len-.13));gain.gain.linearRampToValueAtTime(.0001,now+len);}else gain.gain.setTargetAtTime(.0001,now+len*.49,Math.max(.03,len*.15));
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
 let ready=false,disposed=false,mode='loading',time=0,lastText='',morningCue=0;
 element.hidden=false;fade.style.opacity='1';caption.hidden=true;title.hidden=true;loading.hidden=false;
 const morning=createFirstMorning(T,{compact,reduced,gear,cue:e=>{if(!document.hidden)audio.play(e);}});
 const pixels=createDoors095(T,{compact,reduced});
 const chamber=createPostCredits(T,{compact,reduced,reconstructionOnly:true});
 const settled=Promise.allSettled([morning.ready,pixels.ready,chamber.ready]).then(()=>{if(!disposed){ready=true;loading.hidden=true;mode='morning';}});
 void audio.ready();
 function tick(dt,ratio=2){
  camera.aspect=ratio;
  if(!ready||document.hidden)return {camera,scene:mode==='chamber'?chamber.scene:mode==='pixels'?pixels.scene:morning.scene,music:false,ended:false};
  let view,music=false,ended=false,black=1,text='',endCard=false;
  if(mode==='morning'){
   time+=dt;const story=morningStoryTime(time);while(morningCue<morningCues.length&&morningCues[morningCue].at<=story)audio.play(morningCues[morningCue++]);
   const s=morning.tick(dt,camera);black=s.black;endCard=s.title;
   if(s.signal){text='GAB-1 · SIGNAL ABSENT\nCAR-14 · SIGNAL ABSENT';}
   if(s.dialogue){text=s.dialogue.who+' : '+s.dialogue.text;}
   caption.classList.toggle('is-dialogue',!!s.dialogue);
   music=story>=41.30+DIALOGUE_EXTENSION&&story<49.2+DIALOGUE_EXTENSION;view=morning.scene;
   if(s.done){pixels.play();time=0;mode='pixels';black=1;endCard=false;text='';music=false;}
  }else if(mode==='pixels'){
   const before=time;time+=dt;const s=pixels.tick(dt,camera);view=pixels.scene;black=s.black;ended=s.ended;
   if(before<DOORS.audio&&time>=DOORS.audio)audio.play({name:'doors',pan:0});
   if(s.ended){mode='chamber';time=0;chamber.play();ended=false;}
  }else{
   time+=dt;const s=chamber.tick(dt,camera);view=chamber.scene;black=s.black;ended=s.ended;
  }
  fade.style.opacity=String(black);title.hidden=!endCard;
  if(lastText!==text){caption.textContent=text;caption.hidden=!text;lastText=text;}
  return{camera,scene:view,ended,music};
 }
 function close(resetOverlay=true){
  if(disposed)return;disposed=true;audio.stop();morning.dispose();pixels.dispose();chamber.dispose();if(!resetOverlay)return;element.hidden=true;
  fade.style.opacity='1';title.hidden=caption.hidden=true;loading.hidden=false;
 }
 return {tick,close,ready:settled,stats:()=>({ready,mode,time,first:morning.stats(),post:mode==='chamber'?chamber.stats():pixels.stats()})};
}
