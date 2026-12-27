import {optic,tickOptic} from './enemy-optical-vfx.js';
import {approvedRec03Vertices} from './rec03-approved-mesh.js';
import {buildCampaignRecMesh} from './campaign-rec-mesh.js';
import {segmentBox} from './world-collision.js';
import {trackArmorTarget} from './armor-contact.js';

export function createCampaignRec03(T,scene,site,{notice=()=>{}}={}){
 const mesh=buildCampaignRecMesh(T,scene,site,approvedRec03Vertices(),{
  name:'ORDRE / REC-03 approuvée',skin:0x505360,accent:0xff382d
 });
 const {root,rotate,head,bundles}=mesh;
 const eyeMesh=bundles.find(m=>m.userData.glow&&m.userData.recPiece===2);
 if(eyeMesh)optic(root,head,eyeMesh.material,{color:new T.Color(0xff382d),axis:[0,0,1],pos:[0,.01,.75],radius:.21});
 const visualTargetId=root.uuid;
 trackArmorTarget(scene,{id:visualTargetId},root);
 const box={x:site.x,z:site.z+.02,y:site.y+1.10*site.scale,hx:site.scale*.63,hz:site.scale*.75,height:site.scale*1.22};
 let health=2,network=false,revealed=false,last=0;
 const sensor={x:site.x,y:site.y+1.65*site.scale,z:site.z+.26};
 function reset(remaining=2){health=Number.isInteger(remaining)&&remaining>=0&&remaining<=2?remaining:2;network=revealed=false;last=0;update(null);}
 function hitbox(start,end,near){
  if(health===0)return null;const t=segmentBox(start,end,box);
  return t===null||t>=near?null:{t,id:'rec03',visualTargetId};
 }
 function impact(game){
  if(health<=0)return health;health--;game.event('hit',{playerSource:true,defense:true});
  if(health===0)notice('ORDRE · REC-03 HORS SERVICE',2);
  return health;
 }
 function update(game,{active=false,neutralized=false}={}){
  network=!neutralized&&active&&health>0;
  const t=game?.time??0,p=game?.player;root.visible=!p||Math.hypot(p.x-site.x,p.z-site.z)<46;
  if(!root.visible)return;
  for(const m of bundles)if(m.userData.glow)m.visible=network;tickOptic(root,t,!network);
  rotate.rotation.y=network?Math.sin(t*.74)*.43:0;head.rotation.x=health===0?.37:0;head.rotation.z=health===0?-.24:0;head.position.y=health===0?1.54:1.64;
  revealed=!!(network&&p&&Math.abs(p.elevation-14)<.9&&p.z>=site.z&&Math.hypot(p.x-site.x,p.z-site.z)<7&&
   !game.blocked(sensor,{x:p.x,y:p.elevation+1,z:p.z}));
  if(revealed&&t>=last){notice('ORDRE · REC-03 A REPÉRÉ UNE PRÉSENCE',1.8);game.event?.('sensor-alert',{...sensor,id:'rec03',form:'rec03'});last=t+6;}
 }
 reset();
 return{root,reset,hitbox,impact,update,snapshot:()=>({health,network,revealed,batches:bundles.length}),dispose:mesh.dispose};
}
