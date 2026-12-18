import {createHumanActor,loadHumanBody,loadHumanClips} from './human-actor.js?v=melee-1';
const height=16;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
export const REFUGEE_PLAN=Object.freeze([
 {id:'M12_NEVE',name:'Neve · rescapée',home:[.90,-45.48],ward:[2.13,-46.36],escape:[[-.87,-46.35],[-2.00,-46.25],[-3.40,-46.25]],crouch:.78},
 {id:'M12_MILO',name:'Milo · rescapé',home:[3.15,-47.08],ward:[3.53,-47.63],escape:[[1.50,-46.96],[-.35,-46.75],[-2.20,-46.74],[-3.94,-46.74]],crouch:.93},
 {id:'M12_SANA',name:'Sana · secouriste',home:[5.54,-46.08],ward:[5.19,-46.98],escape:[[3.48,-46.81],[1.68,-46.49],[-.83,-46.52],[-2.23,-47.08],[-3.62,-47.16]],crouch:.58}
].map(o=>Object.freeze(o)));

function along(points,value){
 const lengths=points.slice(1).map((b,i)=>Math.hypot(b[0]-points[i][0],b[1]-points[i][1]));
 const total=lengths.reduce((a,b)=>a+b,0);let distance=total*clamp(value);
 for(let i=0;i<lengths.length;i++){
  const a=points[i],b=points[i+1],len=lengths[i];
  if(distance<=len||i===lengths.length-1){
   const f=Math.min(1,distance/Math.max(.001,len));return {x:a[0]+(b[0]-a[0])*f,z:a[1]+(b[1]-a[1])*f,yaw:Math.atan2(b[0]-a[0],b[1]-a[1]),distance:total*clamp(value)};
  }
  distance-=len;
 }
}
export function refugeePose(index,mode,seconds,reduced=false){
 const r=REFUGEE_PLAN[index],delay=index*.46,t=Math.max(0,seconds-delay);
 if(mode==='sync'){
  const f=ease(t/1.65),p=along([r.home,r.ward],f),toward=Math.atan2(5-p.x,-43.1-p.z);
  return {...p,y:height,yaw:f>.96?toward:p.yaw,walk:f>0&&f<1?1:0,crouch:ease((t-1.42)/.88)*r.crouch,gesture:.21+ease(t/1.2)*.34};
 }
 if(mode==='assault'||mode==='memory'||mode==='evac'){
  const f=mode==='assault'?ease((t-1.30)/6):1,p=along([r.ward,...r.escape],f),walking=f>0&&f<1;
  return {...p,y:height,walk:walking?1:0,crouch:walking?.22:f===0?r.crouch:.40,gesture:(walking?.42:.20)+(reduced?0:.10*Math.sin(t*1.5))};
 }
 return {x:r.home[0],y:height,z:r.home[1],yaw:.25+index*.47,walk:0,distance:0,crouch:0,gesture:.12};
}
const REFUGEE_BODIES=['civ_f07','civ_m09','civ_med'];
export function createRefugeCivilians(T,parent){
 const root=new T.Group();root.name='N12 / Groupe civil du triage';root.visible=false;parent.add(root);
 let rigs=[],disposed=false,visibleCount=0,lastNow=null;
 // Rescapés réalistes (corps Rocketbox, marche et accroupi Mixamo) : la mise en scène (trajets, accroupi) reste celle de refugeePose.
 const ready=Promise.all([loadHumanClips(),...REFUGEE_BODIES.map(loadHumanBody)])
 .then(([clips,...bodies])=>{
  if(disposed)return;
  rigs=REFUGEE_PLAN.map((row,i)=>{
   const actor=createHumanActor(REFUGEE_BODIES[i],bodies[i],clips,{seed:31+i});actor.setIntent({armed:false});
   actor.root.name=row.name;root.add(actor.root);return {actor};
  });
 }).catch(e=>console.warn('M12 / groupe civil',e));
 function update({mode='off',stage,age=0,now=0,reduced=false}={}){
  root.visible=['resonance','assaut','relais','extraction','evacuation'].includes(stage);
  visibleCount=root.visible?rigs.length:0;if(!root.visible){for(const r of rigs)r.actor.setActive(false);return;}
  const dt=lastNow===null||now===lastNow?0.016:Math.min(.1,Math.max(.001,now-lastNow));lastNow=now;
  for(let i=0;i<rigs.length;i++){
   const {actor}=rigs[i];actor.setActive(true);
   const p=refugeePose(i,mode==='off'&&['relais','extraction','evacuation'].includes(stage)?'evac':mode,age,reduced);
   const r=actor.root;r.position.set(p.x,p.y,p.z);
   // refugeePose donne un cap à la manière de l'ancien modèle (regard vers +Z à yaw 0) ; le jeu regarde −Z : on ajoute π.
   const yaw=p.yaw+Math.PI;r.rotation.y=yaw;
   const v=p.walk*(reduced?1.0:1.35)*(p.crouch>.45?.7:1);
   actor.setIntent({vx:-Math.sin(yaw)*v,vz:-Math.cos(yaw)*v,crouch:p.crouch>.45});
   actor.update(dt);
  }
 }
 return{ready,update,stats:()=>({loaded:rigs.length,visible:visibleCount}),dispose(){disposed=true;for(const r of rigs)r.actor.dispose();rigs=[];root.removeFromParent();}};
}
