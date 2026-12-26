import {makeOrdreDefenses} from './ordre-defense-models.js?v=5';
import {batchOrdreHardware} from './campaign-ordre-defenses.js';
import {segmentBox} from './world-collision.js';
import {trackArmorTarget} from './armor-contact.js';

// North relay: above the west-facing front edge, clear of the cabinet's cable tray.
export const FOUNDRY_VIGIE=Object.freeze({x:49.71,y:2.4,z:59.53,scale:.66,yaw:-1.84});
const S=FOUNDRY_VIGIE,forward={x:Math.sin(S.yaw),z:Math.cos(S.yaw)};
const lens={x:S.x+.39*forward.x,y:S.y+.79,z:S.z+.39*forward.z};
const body={x:S.x+.21*forward.x,y:S.y+.59,z:S.z+.21*forward.z,hx:.37,hz:.30,height:.36};

export function foundryVigieSees(game){
 const p=game.player,dx=p.x-lens.x,dz=p.z-lens.z,d=Math.hypot(dx,dz);
 return p.elevation<1&&d>0&&d<10&&(forward.x*dx+forward.z*dz)/d>.69&&
  !game.blocked(lens,{x:p.x,y:p.elevation+1.23,z:p.z});
}

export function createFoundryVigie(T,scene,{notice=()=>{}}={}){
 let rig,device,batches=0,nextNotice=0,visible=false,network=false,detected=false;
 function build(){
  rig=makeOrdreDefenses(T,['camera']);device=rig.props[0];
  rig.root.name='FONDERIE / Vigie-12 du relais nord';
  batches=batchOrdreHardware(T,device).length;
  device.root.position.set(S.x,S.y+.035,S.z);device.root.rotation.y=S.yaw;device.root.scale.setScalar(S.scale);
  const metal=new T.MeshStandardMaterial({color:0x56606b,metalness:.63,roughness:.48});
  const shoe=new T.Mesh(new T.CylinderGeometry(.235,.235,.035,8),metal);
  shoe.position.set(S.x,S.y+.0175,S.z);rig.root.add(shoe);
  const rubber=new T.MeshStandardMaterial({color:0x151b20,roughness:.8});
  const curve=new T.CatmullRomCurve3([
   [S.x+.03,S.y+.28,S.z+.12],[S.x+.08,S.y+.13,S.z+.24],[S.x+.16,S.y+.055,S.z+.28],[S.x+.28,S.y+.05,S.z+.28]
  ].map(p=>new T.Vector3(...p)));
  const cable=new T.Mesh(new T.TubeGeometry(curve,8,.017,6,false),rubber);rig.root.add(cable);
  scene.add(rig.root);
  trackArmorTarget(scene,{id:device.root.uuid},device.root);
 }
 function reset(){
  nextNotice=0;network=detected=visible=false;
  if(rig){rig.reset();rig.root.visible=device.eye.visible=false;}
 }
 function update(game,done){
  const p=game.player,t=game.time;
  visible=Math.hypot(p.x-S.x,p.z-S.z)<29&&p.elevation<7;
  if(visible&&!rig)build();
  if(!rig)return;
  rig.root.visible=visible;
  network=visible&&!done.includes('disj-1')&&device.health>0;
  detected=network&&foundryVigieSees(game);
  if(!visible)return;
  rig.update(t);
  if(!network){device.eye.visible=false;if(device.health)device.head.rotation.set(0,0,0);}
  if(detected&&t>=nextNotice){notice('FONDERIE · PRÉSENCE REPÉRÉE SUR LA CHAÎNE NORD',1.8);nextNotice=t+9;}
 }
 function hitbox(a,b,near){
  if(!visible||!device?.health)return null;
  const t=segmentBox(a,b,body);return t!==null&&t<near?{id:'foundry-vigie',t,visualTargetId:device.root.uuid}:null;
 }
 function impact(game){
  if(!rig?.hit('camera',game.time))return false;
  game.event('hit',{playerSource:true,defense:true});
  if(!device.health){network=detected=false;notice('FONDERIE · VIGIE-12 HORS SERVICE',1.8);}
  return true;
 }
 function dispose(){
  if(!rig)return;
  rig.root.removeFromParent();const geometry=new Set(),materials=new Set();
  rig.root.traverse(o=>{if(o.geometry)geometry.add(o.geometry);if(o.material)materials.add(o.material);if(o.isInstancedMesh)o.dispose();});
  device.root.removeFromParent();
  for(const g of geometry)g.dispose();for(const m of materials){m.map?.dispose();m.dispose();}
  rig=device=null;reset();
 }
 return{reset,update,impact,hitbox,dispose,snapshot:()=>({visible,network,detected,health:device?.health??null,batches})};
}
