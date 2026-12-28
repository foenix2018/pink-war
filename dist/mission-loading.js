import {setScreenMusic} from './menu-music.js';
import {buildLoadingCover,briefingFor} from './mission-briefing.js?v=20261226-cinema-hd-2';
export function missionPresentation(mission=1,characterId='ghju'){
 const info=briefingFor(mission,characterId);
 return {number:mission,title:info.title,description:info.text,image:info.image,signal:characterId==='lylu'?'#78baff':'#ff2d95'};
}

// Stage-based progress: each update follows completed work, never a timed fake
// download percentage. The cover hides only after a real render is validated.
export function createMissionLoading({mission=1,characterId='ghju'}={}){
 let musicEnabled=true;try{musicEnabled=JSON.parse(localStorage.getItem('rosee-settings')||'{}').music!==false;}catch{}
 setScreenMusic('loading',mission,musicEnabled);
 if(!document.querySelector('[data-mission-loading-style]')){
  const link=document.createElement('link');link.rel='stylesheet';link.href=new URL('./mission-loading.css?v=20261112-art-only',import.meta.url).href;link.dataset.missionLoadingStyle='';document.head.append(link);
 }
 const root=document.createElement('section');root.className='pw-mission-loading';root.setAttribute('data-mission',String(mission));root.id='pw-mission-loading';
 root.setAttribute('role','status');root.setAttribute('aria-label','Chargement du chapitre');
 // Keep the graphic cover alone, with real loading progress and recovery controls.
 buildLoadingCover(root,mission,characterId);document.body.append(root);
 let progress=0,failed=false,complete=null;
 function set(value,label){
  if(failed||complete)return;progress=Math.max(progress,Math.min(1,Number(value)||0));
  root.pwLoadingProgress.set(progress,label);
 }
 return {root,set,
  finish(){
   if(complete)return complete;
   set(1,'Secteur prêt');root.pwLoadingProgress.finish();complete=new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!failed){setScreenMusic('gameplay',mission);root.hidden=true;}resolve(!failed);})));return complete;
  },
  fail(message='Le chargement a été interrompu.'){
   failed=true;root.dataset.loadError='true';setScreenMusic('loading',mission);root.hidden=false;root.pwLoadingProgress.fail(message);
  },
  get progress(){return progress;}
 };
}
