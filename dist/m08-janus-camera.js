import {makeOrdreDefenses} from './ordre-defense-models.js?v=5';
import {batchOrdreHardware} from './campaign-ordre-defenses.js';
import {segmentBox} from './world-collision.js';
import {trackArmorTarget} from './armor-contact.js';

// The eastern corner of the elevated steel worktop of the surveillance desk.
export const JANUS_CAMERA=Object.freeze({x:-79.48,y:.8964,z:-29.44,scale:.78,yaw:-.29});
const SITE=JANUS_CAMERA;
const OPTIC=Object.freeze({x:SITE.x-.14,y:SITE.y+.86,z:SITE.z+.54});
const BODY=Object.freeze({x:SITE.x-.06,y:SITE.y+.68,z:SITE.z+.18,hx:.315,hz:.43,height:.39});
export function janusCameraSees(game){
 const p=game.player,dx=p.x-OPTIC.x,dz=p.z-OPTIC.z,d=Math.hypot(dx,dz);
 return p.elevation<1.6&&d>0&&d<9&&
  (Math.sin(SITE.yaw)*dx+Math.cos(SITE.yaw)*dz)/d>.56&&
  !game.blocked(OPTIC,{x:p.x,y:p.elevation+1.28,z:p.z});
}
export function createJanusCamera(T,scene,{notice=()=>{}}={}){
 const models=makeOrdreDefenses(T,['camera']),model=models.props[0];
 const batches=batchOrdreHardware(T,model);
 model.root.position.set(SITE.x,SITE.y,SITE.z);
 model.root.rotation.y=SITE.yaw;model.root.scale.setScalar(SITE.scale);
 models.root.name='JANUS / Vigie-12 du poste de surveillance';
 scene.add(models.root);
 const visualTargetId=model.root.uuid;
 trackArmorTarget(scene,{id:visualTargetId},model.root);
 let network=false,detected=false,visible=false,nextNotice=0;
 function reset(){
  models.reset();models.root.visible=network=detected=visible=false;
  model.eye.visible=false;model.head.rotation.set(0,0,0);nextNotice=0;
 }
 function hitbox(start,end,near){
  if(!visible||!model.health)return null;
  const t=segmentBox(start,end,BODY);
  return t===null||t>=near?null:{id:'janus-vigie',t,visualTargetId};
 }
 function impact(game){
  if(!models.hit('camera',game.time))return;
  game.event('hit',{playerSource:true,defense:true});
  if(!model.health)notice('JANUS · VIGIE-12 HORS SERVICE',1.8);
 }
 function update(game,{active}){
  const p=game.player,t=game.time;
  visible=Math.hypot(p.x-SITE.x,p.z-SITE.z)<29;
  models.root.visible=visible;
  network=!!(active&&model.health);
  detected=visible&&network&&janusCameraSees(game);
  if(!visible)return;
  models.update(t);
  if(!network){model.eye.visible=false;if(model.health)model.head.rotation.set(0,0,0);}
  if(detected&&t>=nextNotice){notice('JANUS · PRÉSENCE REPÉRÉE PAR LA VIGIE-12',1.7);nextNotice=t+9;}
 }
 reset();
 return{root:models.root,reset,update,impact,hitbox,snapshot:()=>({health:model.health,network,detected,visible,batches:batches.length}),dispose(){
  models.root.removeFromParent();const geometry=new Set(),materials=new Set();
  models.root.traverse(o=>{if(o.geometry)geometry.add(o.geometry);if(o.material)materials.add(o.material);if(o.isInstancedMesh)o.dispose();});
  model.root.removeFromParent();
  for(const g of geometry)g.dispose();for(const m of materials){m.map?.dispose();m.dispose();}
 }};
}
