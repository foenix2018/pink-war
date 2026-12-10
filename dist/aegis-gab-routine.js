import {merge} from './geo.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {createContactShadows} from './contact-shadows.js';

export const GAB_ASSISTANT_URL=new URL('./assets/aegis-assistant/gab-1.glb.gz',import.meta.url);
export const GAB_SALON_SEAT=Object.freeze({x:-1.995,z:-1.50,height:.424,yaw:Math.PI/2});
const at=(x,z)=>Object.freeze({x,z});
const station=at(-1.13,1.30),sweep=at(-1.13,.14),sort=at(-1.13,-2.87),seatFront=at(-1.51,-1.50),seat=at(GAB_SALON_SEAT.x,GAB_SALON_SEAT.z);
const cycle=[
 ['idle',station,station,3.8,Math.PI],
 ['walk',station,sweep,2.25,Math.PI],
 ['ramasser',sweep,sweep,2.15,Math.PI],
 ['porter',sweep,sort,5.83,Math.PI],
 ['déposer',sort,sort,1.35,Math.PI],
 ['walk',sort,at(-1.13,-1.50),2.65,0],
 ['walk',at(-1.13,-1.50),seatFront,.78,-Math.PI/2],
 ['s’asseoir',seatFront,seat,1.30,Math.PI/2],
 ['assis',seat,seat,9.0,Math.PI/2],
 ['se lever',seat,seatFront,1.25,Math.PI/2],
 ['walk',seatFront,at(-1.13,-1.50),.76,Math.PI/2],
 ['walk',at(-1.13,-1.50),station,5.42,0]
];
export const GAB_CYCLE=cycle.reduce((sum,c)=>sum+c[3],0);
const smooth=u=>u*u*(3-2*u);
export function gabRoutineFrame(t){
 let local=(t%GAB_CYCLE+GAB_CYCLE)%GAB_CYCLE;
 for(const [name,a,b,d,yaw] of cycle){
  if(local<d){
   const u=local/d,chore=name==='s’asseoir'||name==='se lever';
   const q=chore?smooth(u):u;
   return {name,x:a.x+(b.x-a.x)*q,z:a.z+(b.z-a.z)*q,yaw,u,
    sitting:name==='assis'?1:name==='s’asseoir'?q:name==='se lever'?1-q:0,
    scrap:['idle','walk'].includes(name)&&t%GAB_CYCLE<6.05||name==='ramasser'&&u<.57?'sol':
     name==='ramasser'||name==='porter'||name==='déposer'&&u<.52?'main':name==='déposer'&&u<.86?'en vol':'bac'};
  }
  local-=d;
 }
 return gabRoutineFrame(0);
}
export function createGabAssistant(T,parent,{fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='GAB-1 · châssis d’assistance de la planque';parent.add(group);group.visible=false;
 const anchor=new T.Group();group.add(anchor);anchor.position.set(station.x,0,station.z);
 const clothGeo=new T.BoxGeometry(.115,.023,.084),clothMat=new T.MeshStandardMaterial({color:0xa0b2aa,roughness:.92});
 const scrap=new T.Mesh(clothGeo,clothMat);scrap.rotation.y=.27;group.add(scrap);
 const binParts=[new T.BoxGeometry(.29,.035,.28).translate(0,.026,0)];
 for(const k of [-1,1]){
  binParts.push(new T.BoxGeometry(.035,.22,.29).translate(k*.134,.136,0),new T.BoxGeometry(.24,.22,.033).translate(0,.136,k*.134));
  binParts.push(new T.BoxGeometry(.045,.037,.316).translate(k*.130,.243,0),new T.BoxGeometry(.24,.037,.045).translate(0,.243,k*.132));
 }
 const expanded=binParts.map(x=>x.toNonIndexed()),binGeo=merge(expanded);
 for(const x of [...binParts,...expanded])x.dispose();
 const binMat=new T.MeshStandardMaterial({color:0x404c51,roughness:.8,metalness:.26});
 const collector=new T.Mesh(binGeo,binMat);collector.position.set(sort.x,.026,-3.36);collector.receiveShadow=true;group.add(collector);
 const shadow=createContactShadows(T,group,1,{opacity:.67,name:'Ombre de contact / GAB-1'});
 shadow.mesh.userData.noWorldShadow=true;shadow.mesh.material.toneMapped=false;
 const geo=new Set(),mats=new Set(),tex=new Set();
 const tmp=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),axis=new T.Vector3(),rot=new T.Quaternion(),par=new T.Quaternion(),world=new T.Quaternion();
 let mode='waiting',t=0,previous=null,view=null,rig=null,mixer=null,actions={},current=null,frame=gabRoutineFrame(0),triangles=0,bytes=0,disposed=false,grip=null,hips=null,walkRate=1;
 const legs=[];
 function remember(scene){scene.traverse(o=>{if(o.isMesh){geo.add(o.geometry);for(const m of [].concat(o.material)){mats.add(m);for(const tex0 of [m.map,m.emissiveMap,m.normalMap])if(tex0)tex.add(tex0);}
   o.frustumCulled=false;o.castShadow=false;o.receiveShadow=true;o.userData.noWorldShadow=true;
   triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
 }});}
 function cleanup(){for(const g of geo)g.dispose();for(const m of mats)m.dispose();for(const x of tex){x.dispose();x.image?.close?.();}geo.clear();mats.clear();tex.clear();}
 async function load(){
  if(mode!=='waiting'||disposed)return false;
  mode='loading';
  try{
   const r=await fetchImpl(GAB_ASSISTANT_URL,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Châssis indisponible');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   if(packed.byteLength>700000)throw Error('Châssis hors budget');
   const raw=gunzipSync(packed),{GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
   const gltf=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
   remember(gltf.scene);if(disposed){cleanup();return false;}
   rig=gltf.scene;anchor.add(rig);
   if(triangles>36000)throw Error('Maillage hors budget');
   const find=s=>rig.getObjectByName('mixamorig'+s)??rig.getObjectByName('mixamorig:'+s);
   hips=find('Hips');grip=rig.getObjectByName('CARG1_Grip_R')??find('RightHand');
   for(const side of ['Left','Right'])legs.push(['UpLeg','Leg','Foot','ToeBase'].map(j=>find(side+j)));
   mixer=new T.AnimationMixer(rig);
   for(const clip of gltf.animations)actions[clip.name]=mixer.clipAction(clip);
   if(!actions.Idle||!actions.Walk||!actions.Pickup||!hips||legs.some(l=>l.some(v=>!v)))throw Error('Squelette ou animations absents');
   actions.Pickup.setLoop(T.LoopOnce,1);actions.Pickup.clampWhenFinished=true;
   bytes=packed.byteLength;mode='ready';return true;
  }catch{if(rig){rig.removeFromParent();rig=null;}cleanup();if(!disposed)mode='unavailable';return false;}
 }
 function aim(bone,child,x,y,z,k){
  bone.getWorldPosition(a);child.getWorldPosition(b);b.sub(a).normalize();
  anchor.getWorldQuaternion(world);axis.set(x,y,z).normalize().applyQuaternion(world);
  rot.identity().slerp(new T.Quaternion().setFromUnitVectors(b,axis),k);
  bone.parent.getWorldQuaternion(par);bone.quaternion.premultiply(par.clone().invert().multiply(rot).multiply(par));bone.updateMatrixWorld(true);
 }
 function sit(k){
  if(!k)return;
  for(const [i,[thigh,shin,foot,toe]] of legs.entries()){
   aim(thigh,shin,i===0?.14:-.14,-.045,1,k);
   aim(shin,foot,0,-1,.12,k);
   aim(foot,toe,0,-.10,1,k);
  }
  const py=hips.getWorldPosition(tmp).y;
  anchor.position.y+=(GAB_SALON_SEAT.height+.043-py)*k;
  anchor.updateMatrixWorld(true);
 }
 function update(time,player){
  const active=!player||Math.abs(player.x)<6.6&&player.z>-6&&player.z<4.2&&Math.abs(player.elevation??0)<1.6;
  if(active&&mode==='waiting'&&time>.55)void load();
  const dt=previous===null?0:Math.min(.075,Math.max(0,time-previous));previous=time;view=player;
  group.visible=active&&mode==='ready';if(!group.visible)return;
  const near=player&&Math.hypot(player.x-frame.x,player.z-frame.z)<.58&&frame.name!=='assis';
  if(!near)t+=dt;frame=gabRoutineFrame(t);
  const desired=near?'Idle':['walk','porter'].includes(frame.name)?'Walk':['ramasser','déposer'].includes(frame.name)?'Pickup':'Idle';
  if(current!==desired){
   const old=actions[current],next=actions[desired];next.reset().play();
   if(old)next.crossFadeFrom(old,.20,false);
   current=desired;
  }
  // Heading is interpolated, while the path is fixed to the open salon aisle.
  if(t===0)anchor.rotation.y=frame.yaw;
  const delta=Math.atan2(Math.sin(frame.yaw-anchor.rotation.y),Math.cos(frame.yaw-anchor.rotation.y));
  anchor.rotation.y+=delta*Math.min(1,dt*9);
  anchor.position.set(frame.x,.024,frame.z);
  mixer.update(dt*walkRate);anchor.updateMatrixWorld(true);sit(frame.sitting);
  scrap.visible=frame.scrap!=='bac';
  if((frame.scrap==='main'||frame.scrap==='en vol')&&grip){
   grip.getWorldPosition(tmp);group.worldToLocal(tmp);scrap.position.copy(tmp);scrap.position.y+=.018;
   if(frame.scrap==='en vol'){
    const u=smooth((frame.u-.52)/.34);
    scrap.position.lerp(a.set(collector.position.x,.24,collector.position.z),u);
    scrap.position.y+=Math.sin(Math.PI*u)*.17;
   }
  }
  else scrap.position.set(sweep.x,.037,sweep.z-.27);
  shadow.update([{x:frame.x,y:.052,z:frame.z,w:.65,d:.58,visible:!frame.sitting}]);
 }
 return {root:group,load,update,stats:()=>({mode,time:t,behavior:frame.name,sitting:frame.sitting,scrap:frame.scrap,triangles,bytes,visible:group.visible,playerNearby:!!view}),dispose(){
  if(disposed)return;disposed=true;mixer?.stopAllAction();if(rig)mixer?.uncacheRoot(rig);shadow.dispose();cleanup();
  clothGeo.dispose();clothMat.dispose();binGeo.dispose();binMat.dispose();group.removeFromParent();
 }};
}
