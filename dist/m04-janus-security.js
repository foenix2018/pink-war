import {makeOrdreDefenses} from './ordre-defense-models.js?v=5';
import {batchOrdreHardware} from './campaign-ordre-defenses.js';
import {createCampaignRec04} from './campaign-rec04.js?v=m19-1';
import {segmentBox} from './world-collision.js';
import {trackArmorTarget} from './armor-contact.js';
import {M04_VIGIE as S,M04_VIGIE_SHELF as shelf,M04_REC04 as R,m04SecurityPhase} from './m04-janus-security-sites.js?v=janus4-2';

export function createM04JanusSecurity(T,scene,{notice=()=>{},ground=()=>0}={}){
 let camera=null,drone=null,network=false,detected=false,nextNotice=0;
 const lens={x:S.x+.41,y:S.y+.83,z:S.z+.1};
 const box={x:S.x+.20,y:S.y+.62,z:S.z+.05,hx:.55,hz:.33,height:.49};
 function createCamera(){
  const rig=makeOrdreDefenses(T,['camera']),device=rig.props[0],root=rig.root;
  batchOrdreHardware(T,device);root.name='JANUS / Vigie-12 du sas d’inspection';
  device.root.position.set(S.x,S.y,S.z);
  device.root.rotation.y=S.yaw;device.root.scale.setScalar(S.scale);
  const metal=new T.MeshStandardMaterial({color:0x546475,roughness:.48,metalness:.61});
  const dark=new T.MeshStandardMaterial({color:0x202c37,roughness:.66,metalness:.38});
  const block=(x,y,z,w,h,d,m=metal)=>{
   const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);
   o.receiveShadow=true;root.add(o);return o;
  };
  const back=shelf.x-shelf.hx;
  block(shelf.x,shelf.y+shelf.height/2,shelf.z,shelf.hx*2,shelf.height,shelf.hz*2);
  block(back+.045,shelf.y-.16,S.z,.085,.54,.73,dark);
  for(const z of [S.z-.245,S.z+.245]) {
   const brace=block(back+.32,shelf.y-.16,z,.64,.095,.075);brace.rotation.z=.53;
   const bolt=new T.Mesh(new T.CylinderGeometry(.036,.036,.06,8),metal);
   bolt.position.set(back+.10,shelf.y-.08,z);bolt.rotation.z=Math.PI/2;root.add(bolt);
  }
  scene.add(root);
  const visualTargetId=device.root.uuid;
  trackArmorTarget(scene,{id:visualTargetId},device.root);
  return {rig,device,root,visualTargetId};
 }
 function reset(){
  network=detected=false;nextNotice=0;
  camera?.rig.reset();if(camera)camera.device.eye.visible=false;
  drone?.reset();
 }
 function update(game,stage,done){
  const phase=m04SecurityPhase(stage,done),p=game.player,t=game.time;
  const byScanner=Math.hypot(p.x-S.x,p.z-S.z)<29;
  if(byScanner&&!camera)camera=createCamera();
  network=!!(byScanner&&phase.scanner&&camera?.device.health);
  if(camera){
   camera.root.visible=byScanner;
   if(byScanner){camera.rig.update(t);if(!network){camera.device.eye.visible=false;if(camera.device.health)camera.device.head.rotation.set(0,0,0);}}
  }
  const dx=p.x-lens.x,dz=p.z-lens.z,d=Math.hypot(dx,dz);
  detected=network&&d>0&&d<11.8&&(Math.sin(S.yaw)*dx+Math.cos(S.yaw)*dz)/d>.65&&
    !game.blocked(lens,{x:p.x,y:p.elevation+1.12,z:p.z});
  if(detected&&t>=nextNotice){notice('JANUS · CONTRÔLE VISUEL DU SAS',1.8);nextNotice=t+8;}
  if(!drone&&(phase.hangar||phase.hangarOff)&&Math.hypot(p.x-R.x,p.z-R.z)<27)
   drone=createCampaignRec04(T,scene,R,{notice,trackingLine:'JANUS · REC-04 EN VEILLE DANS LE HANGAR'});
  drone?.update(game,{active:phase.hangar,neutralized:phase.hangarOff,ground});
 }
 function hitbox(a,b,near){
  const cam=camera?.root.visible&&camera.device.health?segmentBox(a,b,box):null;
  const hit=cam!=null&&cam<near?{id:'vigie-sas',t:cam,visualTargetId:camera.visualTargetId}:null;
  return drone?.hitbox(a,b,hit?.t??near)??hit;
 }
 function impact(target,game){
  if(target.id==='rec04')return drone?.impact(game);
  if(!camera?.rig.hit('camera',game.time))return false;
  game.event('hit',{playerSource:true,defense:true});
  if(!camera.device.health)notice('JANUS · VIGIE-12 HORS SERVICE',1.8);
  return true;
 }
 function dispose(){
  drone?.dispose();
  if(!camera)return;
  camera.root.removeFromParent();const geometry=new Set(),materials=new Set();
  camera.root.traverse(o=>{if(o.geometry)geometry.add(o.geometry);if(o.material)materials.add(o.material);if(o.isInstancedMesh)o.dispose();});
  camera.device.root.removeFromParent();
  for(const g of geometry)g.dispose();for(const m of materials){m.map?.dispose();m.dispose();}
 }
 return{reset,update,hitbox,impact,dispose,snapshot:()=>({
  vigie:camera&&{health:camera.device.health,network,detected,visible:camera.root.visible},rec04:drone?.snapshot(),
 })};
}
