import {buildCampaignRecMesh} from './campaign-rec-mesh.js';
import {approvedRec02Vertices} from './rec02-approved-mesh.js';
import {segmentBox} from './world-collision.js';

export function createCampaignRec02(T,scene,site,{notice=()=>{}}={}){
 const geometry=buildCampaignRecMesh(T,scene,site,approvedRec02Vertices(),{name:'AEGIS / REC-02 approuvée'});
 const {root,rotate,head,bundles}=geometry;
 const collision={x:site.x,y:site.y+.07,z:site.z,hx:site.scale*1.35,hz:site.scale*1.45,height:site.scale*2.15};
 let health=4,next=0,active=false,pulses=0,until=0;
 const flash=new T.Mesh(new T.IcosahedronGeometry(.15,0),new T.MeshBasicMaterial({color:0x98efff,toneMapped:false}));
 flash.position.set(0,-.055,1.42);flash.visible=false;head.add(flash);
 const reset=()=>{health=4;next=0;active=false;pulses=0;until=0;head.rotation.z=0;head.position.y=1.64;rotate.rotation.y=site.yaw;for(const m of bundles)m.visible=true;flash.visible=false;};
 reset();
 function hitbox(start,end,near){
  if(health===0||!active)return null;
  const t=segmentBox(start,end,collision);
  return t===null||t>=near?null:{t,id:'rec02'};
 }
 function impact(){
  if(!active||health<=0)return;
  health--;
  if(health===0){head.rotation.z=-.42;head.position.y=1.42;
   for(const m of bundles)if(m.userData.glow)m.visible=false;
   notice('AEGIS · REC-02 HORS SERVICE',2);}
 }
 function update(game,{powered=false,defending=false}={}){
  active=powered&&defending&&health>0&&game.state==='playing';
  flash.visible=active&&game.time<until;
  if(!active)return;
  const origin={x:site.x,y:site.y+1.57*site.scale,z:site.z};
  let target=null,best=13;
  for(const e of game.enemies){
   if(e.hp<=0||e.arrivalPending||e.m12Group!=='breche')continue;
   const d=Math.hypot(e.x-site.x,e.z-site.z);
   if(d<best){const aim={x:e.x,y:(e.elevation??site.y)+(e.aimHeight??1.1),z:e.z};
    if(!game.blocked(origin,aim)){best=d;target=aim;}}
  }
  if(!target){rotate.rotation.y=site.yaw+Math.sin(game.time*.65)*.22;return;}
  const dx=target.x-origin.x,dy=target.y-origin.y,dz=target.z-origin.z;
  rotate.rotation.y=Math.atan2(dx,dz);head.rotation.x=-Math.atan2(dy,Math.hypot(dx,dz));
  if(game.time<next)return;
  const len=Math.hypot(dx,dy,dz)||1;
  const bulletId=game.nextId++;
  game.bullets.push({id:bulletId,discharge:'support',form:'rec02',...origin,vx:dx/len*39,vy:dy/len*39,vz:dz/len*39,life:.65,damage:13,hostile:false,companion:true,weapon:'r9',power:.6});
  game.event?.('turret-shot',{...origin,bulletId,discharge:'support',hostile:false,id:'rec02',form:'rec02',weapon:'r9'});
  pulses++;next=game.time+2.35;until=game.time+.14;
 }
 return{root,reset,hitbox,impact,update,snapshot:()=>({health,active,pulses,batches:bundles.length}),
  dispose(){geometry.dispose();flash.geometry.dispose();flash.material.dispose();}};
}
