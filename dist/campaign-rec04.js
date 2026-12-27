import {optic,tickOptic} from './enemy-optical-vfx.js';
import {dropNanoSalvage} from './nano-forge.js';
import {approvedRec04Vertices} from './rec04-approved-mesh.js';
import {buildCampaignRecMesh} from './campaign-rec-mesh.js';
import {segmentBox} from './world-collision.js';
import {m03Rec04Patrol} from './m03-rec04-site.js';
import {trackArmorTarget} from './armor-contact.js';

export function createCampaignRec04(T,scene,site,{notice=()=>{},trackingLine='ORDRE · REC-04 SUIT LE CONVOI'}={}){
 const mesh=buildCampaignRecMesh(T,scene,site,approvedRec04Vertices(),{
  name:'ORDRE / REC-04 · éclaireur aérien',skin:0x505360,accent:0xff382d,
  spinPivot:[0,1.40,-.34],headPivot:[0,1.43,.31],independentHead:true,
 });
 const {root,rotate,head,bundles}=mesh;root.userData.shadowActor={scale:.82};
 const eyeMesh=bundles.find(m=>m.userData.glow&&m.userData.recPiece===2);
 if(eyeMesh)optic(root,head,eyeMesh.material,{color:new T.Color(0xff382d),axis:[0,0,1],pos:[0,0,.54],radius:.19});
 const visualTargetId=root.uuid;
 trackArmorTarget(scene,{id:visualTargetId},root);
 let health=3,powered=false,alert=false,deadAt=null,finalPos=null,nextNotice=0,flight=null,tick=0;
 const modelY=1.65*site.scale;
 const emitter={id:'rec04',form:'rec04',hp:3,x:0,z:0,elevation:0,motionX:0,motionZ:0,verticalSpeed:0};
 // One pooled set of fictional nanite motes, only used for the shutdown beat.
 const motes=new T.InstancedMesh(new T.IcosahedronGeometry(.034,0),new T.MeshBasicMaterial({color:0xfb5e9f,toneMapped:false}),14);
 motes.visible=false;motes.frustumCulled=false;scene.add(motes);const mote=new T.Object3D();
 function place(x,y,z){root.position.set(x,y-modelY,z);flight={x,y,z};}
 function reset(){
  health=3;powered=alert=false;deadAt=null;finalPos=null;nextNotice=0;tick=0;
  place(site.x,site.y+site.flightHeight,site.z);root.rotation.set(0,Math.PI,0);root.visible=false;
  head.rotation.x=0;rotate.rotation.y=0;motes.visible=false;tickOptic(root,0,true);
  for(const m of bundles)if(m.userData.glow)m.visible=false;
 }
 reset();
 function hitbox(start,end,near){
  if(health===0||!powered||!root.visible||!flight)return null;
  const {x,y,z}=flight,s=site.scale;
  const t=segmentBox(start,end,{x,y:y-.34*s,z,hx:1.40*s,hz:.85*s,height:.82*s});
  return t===null||t>=near?null:{t,id:'rec04',visualTargetId};
 }
 function impact(game){
  if(!powered||health<=0)return false;
  health--;game.event('hit',{playerSource:true,defense:true});
  if(health===0){
   deadAt=game.time;finalPos={...flight,yaw:root.rotation.y};powered=alert=false;
   for(const m of bundles)if(m.userData.glow)m.visible=false;
   dropNanoSalvage(game,{x:flight.x,z:flight.z,elevation:flight.y,form:'probe',tier:2});
   notice('ORDRE · REC-04 NEUTRALISÉ',2);
  }
  return true;
 }
 function update(game,{active=false,neutralized=false,ground=()=>site.y}={}){
  tick=game.time;const t=tick,p=game.player;
  const near=Math.hypot(p.x-site.x,p.z-site.z)<45;
  root.visible=near&&(active||neutralized||health===0);
  powered=active&&!neutralized&&health>0&&near;
  if(!powered&&root.visible&&deadAt===null){deadAt=t;finalPos={...flight,yaw:root.rotation.y};}
  if(!root.visible){motes.visible=false;alert=false;return;}
  if(powered){
   const f=m03Rec04Patrol(site,t),next=m03Rec04Patrol(site,t+.04);
   Object.assign(emitter,{x:f.x,z:f.z,elevation:f.y-.42,hp:health,
    motionX:(next.x-f.x)*25,motionZ:(next.z-f.z)*25,verticalSpeed:(next.y-f.y)*25});
   place(f.x,f.y,f.z);
   root.rotation.set(Math.sin(t*.8)*.033,Math.PI+Math.sin(t*.66)*.61,Math.sin(t*.66)*.076);
   rotate.rotation.y=t*1.4;head.rotation.x=Math.sin(t*.81)*.12;
   const player={x:p.x,y:p.elevation+1.15,z:p.z};
   alert=Math.hypot(p.x-f.x,p.z-f.z)<8.6&&Math.abs(player.y-f.y)<4&&!game.blocked(f,player);
   if(alert&&t>=nextNotice){notice(trackingLine,1.8);game.event?.('sensor-alert',{...f,id:'rec04',form:'rec04'});nextNotice=t+8;}
  }else if(finalPos){
   alert=false;
   const dt=Math.max(0,t-deadAt),g=ground(finalPos.x,finalPos.z),fall=Math.min(1,dt*1.14);
   if(finalPos.restLift===undefined){
    root.position.y=-modelY;root.rotation.set(-.14,finalPos.yaw,.23);head.rotation.x=.24;
    finalPos.restLift=-new T.Box3().setFromObject(root,true).min.y+.012;
   }
   const land=g+finalPos.restLift;
   place(finalPos.x,Math.max(land,finalPos.y-(finalPos.y-land)*fall*fall),finalPos.z);
   root.rotation.set(-.14*fall,finalPos.yaw,.23*fall);
   head.rotation.x=.24*fall;
   motes.visible=health===0&&dt<1.6;
   if(motes.visible)for(let i=0;i<14;i++){
    const a=2.399*i,burst=1-Math.exp(-dt*3),dx=Math.cos(a)*(.18+(i%5)*.11)*burst,dz=Math.sin(a)*(.16+(i%6)*.10)*burst;
    const floor=ground(finalPos.x+dx,finalPos.z+dz);
    mote.position.set(finalPos.x+dx,Math.max(floor+.024,finalPos.y+.25*Math.sin(i*3.1)+.46*dt-3.1*dt*dt),finalPos.z+dz);
    mote.scale.setScalar(Math.max(.05,1-dt/1.6));mote.updateMatrix();motes.setMatrixAt(i,mote.matrix);
   }
   if(motes.visible)motes.instanceMatrix.needsUpdate=true;
  }
  for(const m of bundles)if(m.userData.glow)m.visible=powered;tickOptic(root,t,!powered);
 }
 return{root,reset,hitbox,impact,update,audioSource:()=>powered?emitter:null,snapshot:()=>({
  health,powered,alert,landed:deadAt!==null&&tick-deadAt>=.9,visible:root.visible,position:flight&&{...flight},batches:bundles.length,
 }),dispose(){mesh.dispose();motes.removeFromParent();motes.dispose();motes.geometry.dispose();motes.material.dispose();}};
}
