import {makeOrdreDefenses} from './ordre-defense-models.js?v=5';
import {batchOrdreHardware} from './campaign-ordre-defenses.js';
import {segmentBox} from './world-collision.js';
import {trackArmorTarget} from './armor-contact.js';
import {HELIX_VIGIE as S} from './m10-esplanade-camera-site.js';

const mount={x:S.x,y:S.y+S.deck,z:S.z};
const forward={x:Math.sin(S.yaw),z:Math.cos(S.yaw)};
const lens={x:S.x+.40*forward.x,y:mount.y+.82,z:S.z+.40*forward.z};
const body={x:S.x+.25*forward.x,y:mount.y+.65,z:S.z+.25*forward.z,hx:.42,hz:.34,height:.42};

export function helixVigieSees(game){
 const p=game.player,dx=p.x-lens.x,dz=p.z-lens.z,d=Math.hypot(dx,dz);
 return p.elevation<.9&&d>0&&d<11&&(forward.x*dx+forward.z*dz)/d>.68&&
  !game.blocked(lens,{x:p.x,y:p.elevation+1.23,z:p.z});
}

export function createHelixVigie(T,scene,{notice=()=>{}}={}){
 let rig,device,batches=0,nextNotice=0,visible=false,network=false,detected=false;
 function build(){
  rig=makeOrdreDefenses(T,['camera']);device=rig.props[0];
  rig.root.name='HELIX / Vigie-12 de l’esplanade';
  batches=batchOrdreHardware(T,device).length;
  device.root.position.set(mount.x,mount.y,mount.z);
  device.root.rotation.y=S.yaw;device.root.scale.setScalar(S.scale);
  const post=new T.Group();post.position.set(S.x,S.y,S.z);post.rotation.y=S.yaw;rig.root.add(post);
  const cast=new T.MeshStandardMaterial({color:0x596573,roughness:.55,metalness:.61});
  const inset=new T.MeshStandardMaterial({color:0x263542,roughness:.61,metalness:.42});
  const gasket=new T.MeshStandardMaterial({color:0x111921,roughness:.86});
  const mesh=(g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.receiveShadow=true;post.add(o);return o;};
  mesh(new T.CylinderGeometry(.31,.32,.11,8),cast,0,.055,0);
  mesh(new T.CylinderGeometry(.155,.245,.31,8),inset,0,.24,0);
  mesh(new T.CylinderGeometry(.119,.155,1.10,8),cast,0,.91,0);
  mesh(new T.CylinderGeometry(.18,.12,.10,8),inset,0,1.46,0);
  mesh(new T.CylinderGeometry(.285,.18,.04,8),cast,0,1.53,0);
  mesh(new T.BoxGeometry(.185,.29,.035),inset,0,.64,-.145);
  const cable=new T.CatmullRomCurve3([[-.10,.59,-.14],[-.18,.81,-.15],[-.16,1.15,-.13],[-.10,1.48,-.17],[.06,1.55,-.15]].map(p=>new T.Vector3(...p)));
  mesh(new T.TubeGeometry(cable,10,.019,6,false),gasket,0,0,0);
  for(const x of [-.16,.16])for(const z of [-.16,.16])mesh(new T.CylinderGeometry(.028,.028,.027,6),inset,x,.116,z);
  scene.add(rig.root);
  trackArmorTarget(scene,{id:device.root.uuid},device.root);
 }
 function reset(){
  nextNotice=0;network=detected=visible=false;
  if(rig){rig.reset();rig.root.visible=device.eye.visible=false;}
 }
 function update(game,veille){
  const p=game.player,t=game.time;
  visible=Math.hypot(p.x-S.x,p.z-S.z)<29&&p.elevation<5;
  if(visible&&!rig)build();
  if(!rig)return;
  rig.root.visible=visible;
  network=visible&&veille&&device.health>0;
  detected=network&&helixVigieSees(game);
  if(!visible)return;
  rig.update(t);
  if(!network){device.eye.visible=false;if(device.health)device.head.rotation.set(0,0,0);}
  if(detected&&t>=nextNotice){notice('HELIX · PRÉSENCE REPÉRÉE SUR L’ESPLANADE',1.8);nextNotice=t+9;}
 }
 function hitbox(a,b,near){
  if(!visible||!device?.health)return null;
  const t=segmentBox(a,b,body);return t!==null&&t<near?{id:'helix-vigie',t,visualTargetId:device.root.uuid}:null;
 }
 function impact(game){
  if(!rig?.hit('camera',game.time))return false;
  game.event('hit',{playerSource:true,defense:true});
  if(!device.health){network=detected=false;notice('HELIX · VIGIE-12 HORS SERVICE',1.8);}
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
