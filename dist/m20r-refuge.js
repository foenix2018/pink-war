import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {createCompatibleRenderer,graphicsProfile,rendererBackend,renderPixelRatio} from './renderer-policy.js';
import {REFUGE,createRefuge,moveRefuge} from './m20r-refuge-plan.js';
import {buildRefuge} from './m20r-refuge-art.js';
import {GALLERY} from './m20r-gallery-plan.js';
import {buildGallery} from './m20r-gallery-art.js';
import {RELAY} from './m20r-relay-plan.js';
import {buildRelay} from './m20r-relay-art.js';
import {PINK} from './m20r-pink-plan.js';
import {buildPinkChamber} from './m20r-pink-art.js';

import {ARCHIVE} from './m20r-archive-plan.js';
import {buildArchives} from './m20r-archive-art.js';
import {LOGS,linesFor} from './m20-story.js';

import {VEILLE} from './m20r-veille-plan.js';
import {buildVeille} from './m20r-veille-art.js';

const $=id=>document.getElementById(id);
const q=new URLSearchParams(location.search);
const save='pink-wars-m20r-refuge-v1';
const read=()=>{try{const p=Number(localStorage.getItem(save));return Number.isInteger(p)&&p>=0&&p<=20?p:0;}catch{return 0;}};
const statuses=['Rejoindre le bureau AEGIS.','Actionner le panneau du sas.','Franchir le sas puis consigner l’arrivée.','Entrer dans la galerie et rétablir son alimentation au disjoncteur.','Attendre la remise sous tension, puis déverrouiller le sas du relais.','Franchir le sas de la galerie et atteindre le poste.','Rejoindre le pupitre de la turbine du relais de secours.','Attendre la stabilisation puis alimenter le canal au pupitre de sortie.','Franchir le sas du relais et consigner le passage.','Dans la Chambre PINK, calibrer la station rose de GAB‑1.','Attendre la calibration rose, puis calibrer la station bleue de CAR‑14.','Les deux stations doivent être prêtes avant de synchroniser au pupitre de sortie.','Franchir le sas de la Chambre PINK et consigner le passage.','Consulter les souvenirs sur le premier pupitre des archives.','Copier les souvenirs sur le deuxième pupitre. L’annexe est facultative.','Franchir le sas puis consigner la sauvegarde.','Rejoindre la Salle de veille et s’approcher du mémorial de Gabrielle.','S’approcher du mémorial de Carla.','Déverrouiller le sas technique à droite.','Franchir le sas puis consigner le passage.','Salle de veille franchie. La Dernière ligne reste à construire.'];
async function boot(){
 const p=graphicsProfile({userAgent:navigator.userAgent,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu,platform:navigator.platform},q.get('quality')||'performance',q.get('renderer')==='webgl');
 const {renderer,canvas}=await createCompatibleRenderer({canvas:$('world'),WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile:p});
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,innerWidth/innerHeight,.065,160);
 const art=buildRefuge(T,scene,{low:p.phone||p.artQuality==='low'}),keys=new Set();
 const gallery=buildGallery(T,scene,{low:p.phone||p.artQuality==='low'});
 const relay=buildRelay(T,scene,{low:p.phone||p.artQuality==='low'});
 const pink=buildPinkChamber(T,scene,{low:p.phone||p.artQuality==='low'});
 const archive=buildArchives(T,scene,{low:p.phone||p.artQuality==='low'});
 const veille=buildVeille(T,scene,{low:p.phone||p.artQuality==='low'});
 const resume=read(),start=resume===20?{x:VEILLE.finish.x,z:VEILLE.finish.z,yaw:0}:resume===19?{x:VEILLE.gate.x,z:-237.4,yaw:0}:resume===18?{x:6.42,z:-234.88,yaw:Math.PI*-.5}:resume===17?{x:-1.55,z:-234.88,yaw:0}:resume===16?{x:ARCHIVE.finish.x,z:ARCHIVE.finish.z,yaw:0}:resume===15?{x:1.55,z:-205.72,yaw:0}:resume===14?{x:5.27,z:ARCHIVE.read.z,yaw:0}:resume===13?{x:PINK.checkpoint.x,z:PINK.checkpoint.z,yaw:0}:resume===12?{x:1.55,z:-156.78,yaw:0}:resume===11?{x:5.25,z:PINK.blueConsole.z,yaw:0}:resume===10?{x:-2.28,z:PINK.pinkConsole.z,yaw:0}:resume===9?{x:RELAY.checkpoint.x,z:RELAY.checkpoint.z,yaw:0}:resume===8?{x:RELAY.gate.x,z:-108.6,yaw:0}:resume===7?{x:-1.42,z:RELAY.console.z,yaw:0}:resume===6?{x:GALLERY.checkpoint.x,z:GALLERY.checkpoint.z,yaw:0}:resume===5?{x:1.55,z:-59.16,yaw:0}:resume===4?{x:5.25,z:GALLERY.breaker.z,yaw:0}:resume===3?{x:REFUGE.finish.x,z:REFUGE.finish.z,yaw:0}:resume===2?{x:REFUGE.door.x,z:-14.15,yaw:0}:resume===1?{x:-7.9,z:4.7,yaw:0}:REFUGE.start;
 const player={...start},clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
 let state=createRefuge(resume),yaw=start.yaw,pitch=.06,review=false,frames=0,last=0,busy=false,drag=null;
 function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(renderPixelRatio(p,devicePixelRatio,innerWidth,innerHeight));renderer.setSize(innerWidth,innerHeight,false);}
 window.addEventListener('resize',resize);resize();
 $('pad').hidden=!p.phone;
 const show=()=>{camera.position.set(player.x,1.67,player.z);camera.rotation.set(pitch,yaw,0,'YXZ');};
 const live=()=>{review=false;show();$('review').textContent='Vue en plongée';};
 const cameraPose=(eye,look)=>{review=true;camera.position.fromArray(eye);camera.lookAt(new T.Vector3(...look));$('review').textContent='Retour au joueur';};
 function persist(){try{const s=state.stage===2&&!state.open?1:state.stage===5&&!state.galleryOpen?4:state.stage===8&&!state.relayOpen?7:state.stage===12&&!state.pinkOpen?11:state.stage===15&&!state.archiveOpen?14:state.stage===19&&!state.veilleOpen?18:state.stage;localStorage.setItem(save,String(s));}catch{}}
 const dialog=$('archive-reader');
 function openRecord(title,source,text){
  $('record-title').textContent=title;$('record-source').textContent=source;$('record-text').textContent=text;
  if(!dialog.open){keys.clear();dialog.showModal();}
 }
 function interact(){
  if(review||dialog.open)return false;
  if(state.optional(player)){
   const log=LOGS.maintenance;
   openRecord(log.title,log.stamp,log.lines[0]);return true;
  }
  const action=state.stage;
  if(!state.interact(player))return false;
  if(action===13)openRecord('Archives · Corridor des mémoires','CONVERGENCE · Fonds local',linesFor('s4-1')[0].text+' '+LOGS.ridge.lines[0]);
  if(action===16)openRecord('Gabrielle','Mémorial · GAB-1',linesFor('s5-1')[0].text);
  if(action===17)openRecord('Carla','Mémorial · CAR-14',linesFor('truth').find(line=>line.who==='cara').text.split(',')[0]+'.');
  persist();
  return true;
 }
 function sync(){
  const text=statuses[state.stage];if($('status').value!==text)$('status').value=text;
  $('use').hidden=review||dialog.open||(!state.near(player)&&!state.optional(player));
  $('use').textContent='F · '+(state.optional(player)?'Lire l’archive secondaire':['Consulter le poste','Déverrouiller le sas','Consigner le passage','Rétablir l’alimentation','Ouvrir le sas du relais','Consigner le poste','Démarrer la turbine','Alimenter le canal','Consigner le relais','Calibrer GAB‑1','Calibrer CAR‑14','Synchroniser les stations','Consigner la Chambre PINK','Consulter les souvenirs','Sauvegarder et ouvrir le sas','Consigner la sauvegarde','Lire le mémorial de Gabrielle','Lire le mémorial de Carla','Manœuvrer le sas','Consigner la Salle de veille',''][state.stage]);
  const sector=player.z<-218.4?'06 · Salle de veille':player.z<-169.8?'05 · Corridor des mémoires':player.z<-126.2?'04 · Chambre PINK':player.z<-72.3?'03 · Relais de secours':player.z<-28.3?'02 · Galerie de séparation':'01 · Dernier refuge';if($('sector').textContent!==sector)$('sector').textContent=sector;
 }
 function pointerStart(e){drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture?.(e.pointerId);}
 canvas.addEventListener('pointerdown',pointerStart);
 canvas.addEventListener('pointermove',e=>{
  if(review||!drag||e.pointerId!==drag.id)return;
  yaw-=(e.clientX-drag.x)*.004;pitch=clamp(pitch-(e.clientY-drag.y)*.0032,-1.34,1.34);
  drag.x=e.clientX;drag.y=e.clientY;
 });
 for(const n of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(n,()=>drag=null);
 window.addEventListener('keydown',e=>{if(dialog.open)return;keys.add(e.code);if(e.code==='KeyF'&&!e.repeat)interact();if(e.code==='KeyH'&&!e.repeat)document.body.classList.toggle('clean');if(e.code.startsWith('Arrow'))e.preventDefault();});
 window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>keys.clear());
 for(const e of $('pad').querySelectorAll('button')){
  e.onpointerdown=x=>{keys.add(e.dataset.key);e.setPointerCapture?.(x.pointerId);};
  e.onpointerup=e.onpointercancel=e.onlostpointercapture=()=>keys.delete(e.dataset.key);
 }
 $('use').onclick=interact;$('clean').onclick=()=>document.body.classList.toggle('clean');
 $('review').onclick=()=>review?live():player.z<-218.4?cameraPose([3.9,12.4,-221.3],[1.55,.8,-230.5]):player.z<-169.8?cameraPose([11.8,16.9,-180.2],[1.55,0,-191.4]):player.z<-126.2?cameraPose([6.7,10.9,-133.2],[1.55,1.25,-142.17]):player.z<-72.3?cameraPose([6.7,14.4,-81.6],[-4.5,2.1,-98.6]):player.z<-28.3?cameraPose([5.9,9.2,-34.5],[1.55,.4,-43.1]):cameraPose([10.5,10.8,13.3],[-3.4,.4,-6.5]);
 $('restart').onclick=()=>{state=createRefuge();try{localStorage.removeItem(save);}catch{}Object.assign(player,REFUGE.start);yaw=REFUGE.start.yaw;pitch=.06;live();};
 await Promise.all([art.ready,gallery.ready,relay.ready,pink.ready,archive.ready,veille.ready]);show();sync();
 const is=(...a)=>Number(a.some(k=>keys.has(k)));
 async function tick(now){
  requestAnimationFrame(tick);if(busy)return;busy=true;
  const dt=clamp((now-(last||now-16))/1000,.003,.075);last=now;
  try{
   if(!review){
    yaw+=(is('ArrowLeft')-is('ArrowRight'))*dt*1.72;
    const fw=is('KeyW','KeyZ','ArrowUp')-is('KeyS','ArrowDown'),side=is('KeyD')-is('KeyA','KeyQ'),d=dt*(keys.has('ShiftLeft')?6.0:3.85)/Math.max(1,Math.hypot(fw,side));
    if(!dialog.open)moveRefuge(player,(-Math.sin(yaw)*fw+Math.cos(yaw)*side)*d,(-Math.cos(yaw)*fw-Math.sin(yaw)*side)*d,state.open,state.galleryOpen,state.relayOpen,state.pinkOpen,state.archiveOpen,state.veilleOpen);
    const wasOpen=state.open,wasGalleryOpen=state.galleryOpen,wasRelayOpen=state.relayOpen,wasPinkOpen=state.pinkOpen,wasArchiveOpen=state.archiveOpen,wasVeilleOpen=state.veilleOpen;state.tick(dt);if(state.open!==wasOpen||state.galleryOpen!==wasGalleryOpen||state.relayOpen!==wasRelayOpen||state.pinkOpen!==wasPinkOpen||state.archiveOpen!==wasArchiveOpen||state.veilleOpen!==wasVeilleOpen)persist();
    show();
   }
   art.update(state);gallery.update(state,camera.position.z<-12&&camera.position.z>-92,review&&camera.position.y>6.8,now/1000);relay.update(state,camera.position.z<-55&&camera.position.z>-144,review&&camera.position.y>12.5,now/1000);pink.update(state,camera.position.z<-106&&camera.position.z>-179,review&&camera.position.y>9.2,now/1000);archive.update(state,camera.position.z<-151&&camera.position.z>-225,review&&camera.position.y>6.45,camera.position.z);veille.update(state,camera.position.z<-201,review&&camera.position.y>5.85);sync();
   if(renderer.renderAsync)await renderer.renderAsync(scene,camera);else renderer.render(scene,camera);
   frames++;
  }catch(e){$('status').value='Rendu interrompu : '+e.message;console.error(e);}
  finally{busy=false;}
 }
 window.__M20_REBUILD=Object.freeze({
  snapshot:()=>({stage:state.stage,open:state.open,door:state.progress,backend:rendererBackend(renderer),frames,position:{...player},power:state.powerProgress,galleryOpen:state.galleryOpen,galleryGate:state.galleryProgress,gallery:gallery.stats(),relayCharge:state.relayCharge,relayOpen:state.relayOpen,relayGate:state.relayGate,relay:relay.stats(),pinkCharge:state.pinkCharge,blueCharge:state.blueCharge,pinkGate:state.pinkGate,pinkOpen:state.pinkOpen,pink:pink.stats(),archiveGate:state.archiveGate,archiveOpen:state.archiveOpen,archive:archive.stats(),veilleGate:state.veilleGate,veilleOpen:state.veilleOpen,veille:veille.stats(),...art.stats()}),
  debug:q.has('debug')?{pose:cameraPose,walk:live,place(x,z,az){player.x=x;player.z=z;yaw=az;live();}}:null
 });
 requestAnimationFrame(tick);
}
boot().catch(e=>{console.error(e);$('status').value='Impossible de lancer : '+e.message;});
