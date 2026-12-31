import {RADIO_NOX_POINT,RADIO_ROOM} from './refuge-radio-life.js?v=26';
import {NOX_TABLE,installNoxTable} from './nox-repair.js';
import {RD_AIRLOCK_DOORS,rdPoint,rdLabPoint,rdLocal} from './aegis-rd-layout.js?v=rd6-grand-hall';
import {applyRobotVariant} from './nox-variant.js';
import {createRefugeTraversal} from './aegis-refuge-layout.js';
import {bodyOverlapsHeight,footprintContains,solidCollider} from './world-collision.js';

// One story character, not a second display copy. The seat of his existing
// repair dialogue is now this diagnostic terminal. No rewards or conditions
// are granted here: noxStatus remains the canonical campaign gate.
export const RD_NOX_STATION=Object.freeze({
 ...NOX_TABLE.station,...rdLabPoint(7.35,34.45),name:'NOX-1 · diagnostic',
 action:'Parler à NOX / diagnostic',room:'rd-labo',radius:1.55,
 copy:'Recherche et reconstruction de NOX-1 · état réel de la campagne.',
});
export function installRDNoxStation(layout,found){
 installNoxTable(layout,false); // clears legacy bench/table/robot-port relocation
 if(found)layout.stations.push({...RD_NOX_STATION});
}

export const RD_NOX_WAYPOINTS=Object.freeze([
 [-2.2,25],[-2.2,30.5],[-2.2,36.5],[-2.2,40.5],
 [-.95,40.5],[-.95,36.5],[-.95,30.5],[-.95,25],
].map(([x,z])=>Object.freeze(rdPoint(x,z))));
export const RD_NOX_ASSET='./assets/nox/nox-1.glb';
export const RD_NOX_WALK_SPEED=.82;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const sameDeck=(p,q)=>Math.abs((p.elevation??p.y??0)-(q.elevation??q.y??0))<1.6;
export const createRDResidentState=()=>({...RD_NOX_WAYPOINTS[0],index:0,waiting:1.2,yaw:-Math.PI/2,moving:false});
// Bounded, patient walking only. Never traverse the sas, gates, laboratory
// nor service bay. Stop and wait when the human occupies the next step.
export function stepRDResident(state,dt,{player=null,clear=()=>true}={}){
 const elapsed=Math.max(0,Math.min(.08,dt));state.moving=false;
 if(elapsed===0)return state;
 if(state.waiting>0){state.waiting=Math.max(0,state.waiting-elapsed);return state;}
 const goal=RD_NOX_WAYPOINTS[(state.index+1)%RD_NOX_WAYPOINTS.length];
 const d=dist(state,goal);
 if(d<.015){state.index=(state.index+1)%RD_NOX_WAYPOINTS.length;state.waiting=state.index%2===0?2.2:1.1;return state;}
 const step=Math.min(d,RD_NOX_WALK_SPEED*elapsed),f=step/d;
 const next={x:state.x+(goal.x-state.x)*f,z:state.z+(goal.z-state.z)*f,elevation:state.elevation};
 if(player&&sameDeck(player,next)&&dist(player,next)<1.02&&dist(player,next)<=dist(player,state)+1e-5)return state;
 if(!clear(state,next))return state;
 const desired=Math.atan2(-(next.x-state.x),-(next.z-state.z));
 const turn=Math.atan2(Math.sin(desired-state.yaw),Math.cos(desired-state.yaw));
 state.yaw+=Math.max(-3.2*elapsed,Math.min(3.2*elapsed,turn));
 // Finish turning before stepping, avoids lateral foot sliding.
 if(Math.abs(turn)>.35)return state;
 Object.assign(state,next,{moving:true});return state;
}
export const RD_NOX_RECALL_TARGET=Object.freeze({x:8.5,z:9.5,y:0,elevation:0});
const RECALL_SPEED=1.05,RADIUS=.30,BODY_HEIGHT=1.3;
const blocked=(p,bodies)=>bodies.some(b=>solidCollider(b)&&!b.walkableSurface&&b.kind!=='deck'&&footprintContains(b,p.x,p.z,RADIUS)&&bodyOverlapsHeight({...p,bodyHeight:BODY_HEIGHT},b));
function support(tr,p,expected){
 return tr.surfaces(p.x,p.z).filter(v=>Math.abs(v.height-expected)<.70).sort((a,b)=>Math.abs(a.height-expected)-Math.abs(b.height-expected))[0];
}
// Dense samples follow the SAME floor/stair surfaces as GHJU/LYLU.
export function planRDRecallRoute(navigation,layout,from,to=RD_NOX_RECALL_TARGET,tr=createRefugeTraversal()){
 if(!navigation.free(to.x,to.z,to.elevation)||!navigation.inRoom(to,dist(to,RADIO_NOX_POINT)<.01&&sameDeck(to,RADIO_NOX_POINT)?RADIO_ROOM:'atelier'))return null;
 const raw=navigation.path(from,to);
 if(!raw?.length||dist(raw.at(-1),to)>.2)return null;
 const fixed=layout.colliders.filter(b=>solidCollider(b)&&!b.walkableSurface&&b.kind!=='deck');
 const points=[];let a=from,last=from;
 for(const b of raw){
  const dy=(b.elevation??0)-(a.elevation??0),n=Math.max(1,Math.ceil(Math.hypot(dist(a,b),dy)/.13));
  for(let i=1;i<=n;i++){
   const u=i/n,p={x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u},v=support(tr,p,a.elevation+dy*u);
   if(!v)return null;
   const q={...p,y:v.height,elevation:v.height};
   if(Math.abs(q.elevation-last.elevation)>.42||blocked(q,fixed))return null;
   if((layout.doors||[]).some(d=>d.manual&&d.id!=='aegis-apartment'&&Math.abs((d.y||0)-q.elevation)<.55&&Math.abs(q[d.axis||'z']-d[d.axis||'z'])<.43&&Math.abs(q[d.axis==='x'?'z':'x']-d[d.axis==='x'?'z':'x'])<d.width*.5+.35))return null;
   points.push(q);last=q;
  }
  a=b;
 }
 return points;
}
export function createRDRecall(navigation,layout,{doorStates=()=>[],doorBodies=()=>[],openDoor=()=>{},airlock=null,traversal=createRefugeTraversal()}={}){
 let phase='patrouille',reason=null,route=[],index=0,purpose='atelier';
 const doors=layout?.doors||[];
 const stateOf=()=>({phase,reason,purpose,remaining:phase==='rappel'?Math.round(Math.max(0,route.length-index)*.13):0});
 function request(state,allowed,target=RD_NOX_RECALL_TARGET){
  const task=dist(target,RADIO_NOX_POINT)<.01&&sameDeck(target,RADIO_NOX_POINT)?'radio':'atelier';
  if(!allowed){phase='indisponible';reason='NOX non réparé';return false;}
  if((phase==='rappel'||phase==='arrivé')&&purpose===task)return true;
  if(task==='radio'&&phase==='rappel'&&purpose==='atelier')return false;
  if(!layout){phase='indisponible';reason='Navigation indisponible';return false;}
  route=planRDRecallRoute(navigation,layout,state,target,traversal)||[];index=0;
  if(!route.length){phase='indisponible';reason='Passage indisponible';return false;}
  phase='rappel';purpose=task;reason=null;return true;
 }
 function ordinaryDoor(p,q){
  for(const d of doors){
   if(d.manual&&d.id!=='aegis-apartment'||Math.abs((d.y||0)-q.elevation)>.6)continue;
   const axis=d.axis||'z',other=axis==='x'?'z':'x';
   const old=Math.abs(p[axis]-d[axis]),near=old<1.10&&Math.abs(p[other]-d[other])<d.width*.5+.2;
   if(near&&(Math.abs(q[axis]-d[axis])<old||old<.55)){
    openDoor(d.id);
    const st=doorStates().find(s=>s.id===d.id);if(st&&st.open<.92)return false;
   }
  }
  return true;
 }
 function sas(p,q){
  if(!airlock||Math.abs(p.elevation+4.6)>.6)return true;
  const a=rdLocal(p.x,p.z);
  if(Math.abs(a.x)>2.6)return true;
  const f=route[Math.min(route.length-1,index+10)],forward=rdLocal(f.x,f.z);
  for(const d of RD_AIRLOCK_DOORS){
   if(Math.abs(a.z-d.z)>1.4)continue;
   const toward=(d.z-a.z)*(forward.z-a.z)>0 || Math.abs(a.z-d.z)<.55;
   if(toward){
    const st=airlock.snapshot();
    if(st[d.id].open>.96)break;
    // Preserve the native interlock's existing pending order.
    if(st.pending&&st.pending!==d.id)return false;
    airlock.request(d.id,{ensure:true});return false;
   }
  }
  return true;
 }
 function tick(state,dt,player){
  state.moving=false;
  if(phase!=='rappel')return;
  const elapsed=Math.max(0,Math.min(.08,dt));if(!elapsed)return;
  const goal=route[index];if(!goal){phase='arrivé';reason=null;return;}
  const dx=goal.x-state.x,dz=goal.z-state.z,d=Math.hypot(dx,dz);
  if(d<.003){state.elevation=state.y=goal.elevation;if(++index>=route.length){phase='arrivé';reason=null;}return;}
  const f=Math.min(1,RECALL_SPEED*elapsed/d),x=state.x+dx*f,z=state.z+dz*f,v=support(traversal,{x,z},state.elevation+(goal.elevation-state.elevation)*f);
  if(!v||Math.abs(v.height-state.elevation)>.42){reason='Palier indisponible';return;}
  const next={x,z,elevation:v.height,y:v.height};
  const turn=Math.atan2(Math.sin(Math.atan2(-dx,-dz)-state.yaw),Math.cos(Math.atan2(-dx,-dz)-state.yaw));
  state.yaw+=Math.max(-3.2*elapsed,Math.min(3.2*elapsed,turn));
  if(Math.abs(turn)>.35)return;
  if(!sas(state,next)||!ordinaryDoor(state,next)||blocked(next,[...doorBodies(),...(airlock?.colliders??[])])){reason='Porte en attente';return;}
  if(player&&sameDeck(player,next)&&dist(player,next)<1.02&&dist(player,next)<=dist(player,state)+1e-5){reason='Passage occupé';return;}
  reason=null;Object.assign(state,next,{moving:true});
  if(f>=1-1e-7){if(++index>=route.length){phase='arrivé';reason=null;state.moving=false;}}
 }
 return{request,tick,snapshot:stateOf,fail(message){phase='indisponible';reason=message;}};
}
const defaultLoad=async()=>{
 const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
 return new GLTFLoader().loadAsync(RD_NOX_ASSET);
};
function removeModel(model){
 if(!model)return;
 const materials=new Set(),textures=new Set(),geometry=new Set();
 model.traverse(o=>{
  if(o.geometry)geometry.add(o.geometry);
  for(const m of [].concat(o.material||[]))if(m){materials.add(m);for(const t of Object.values(m))if(t?.isTexture)textures.add(t);}
 });
 geometry.forEach(g=>g.dispose());textures.forEach(t=>t.dispose());materials.forEach(m=>m.dispose());
}
export function createRDNox(T,{scene,diagnostic,navigation,layout=null,doorStates,doorBodies,openDoor,airlock,onAssembled=()=>{},loadAsset=defaultLoad,onVariant=applyRobotVariant}={}){
 if(!diagnostic)return null;
 const root=new T.Group();root.name='AEGIS ZONE B / NOX-1';root.visible=false;scene.add(root);
 const state=createRDResidentState(),recall=createRDRecall(navigation,layout,{doorStates,doorBodies,openDoor,airlock});
 const collider={id:'rd-nox-resident',kind:'refuge-staff',...rdPoint(-2.2,25),hx:.27,hz:.27,height:1.3,noCollision:true,mantle:false,traversalFloor:true,passageDoor:true};
 let status={found:false,repaired:false,stage:0,shown:0,reserve:0},shown=0,model=null,mixer=null,loaded=false,loading=null,error=null,gone=false,activeClip=null,idle=null,walk=null,scale=1,talkUntil=0,face=null,firstShown=false;
 function syncDiagnostic(){diagnostic.visible=!!(status.found&&!status.repaired&&!gone);}
 function setStatus(s,{shown:past=shown}={}){
  status=s||status;shown=Math.max(0,Math.min(past,status.stage));
  syncDiagnostic();
  if(!status.repaired){root.visible=false;collider.noCollision=true;}
 }
 async function load(){
  if(loading||loaded||error||gone||!status.repaired)return loading;
  loading=(async()=>{
   try{
    const g=await loadAsset();if(gone){removeModel(g.scene);return;}
    model=g.scene;model.rotation.y=Math.PI;root.add(model);
    onVariant({},root,model);
    model.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;o.frustumCulled=false;for(const m of [].concat(o.material||[]))if(m?.name==='Visiere')face=m;}});
    const clips=g.animations||[],a=clips.find(c=>c.name==='nox_idle'),b=clips.find(c=>c.name==='nox_walk');
    if(!a||!b)throw Error('Clips civils NOX indisponibles');
    mixer=new T.AnimationMixer(model);idle=mixer.clipAction(a);walk=mixer.clipAction(b);
    idle.play();activeClip=idle;mixer.update(0);root.updateMatrixWorld(true);
    const box=new T.Box3().setFromObject(model,true);
    scale=1.3/Math.max(.5,box.max.y-box.min.y);
    model.scale.setScalar(scale);model.position.y=-box.min.y*scale;
    const def=g.parser?.json?.animations?.find(v=>v.name==='nox_walk');
    walk.timeScale=Math.max(.6,Math.min(1.7,RD_NOX_WALK_SPEED/((def?.extras?.speed||.686)*scale)));
    loaded=true;syncDiagnostic();
   }catch(e){
    error=String(e);recall.fail('Modèle de NOX indisponible');root.visible=false;collider.noCollision=true;
    if(model){mixer?.stopAllAction();root.remove(model);removeModel(model);model=null;}
   }finally{loading=null;}
  })();
  return loading;
 }
 function update(dt,t,player){
  if(gone||!player)return;
  syncDiagnostic();
  if(status.found&&shown<status.stage&&sameDeck(player,RD_NOX_STATION)&&dist(player,RD_NOX_STATION)<4){
   // The diagnostic shows the current real assembly status in its native
   // panel; record it as seen only when the player is present.
   shown=status.stage;onAssembled(shown);
  }
  const mode=recall.snapshot().phase;
  // Recall progresses offscreen without loading/animating the expensive mesh.
  if(status.repaired&&mode==='rappel')recall.tick(state,dt,player);
  const q=rdLocal(player.x,player.z);
  const localVisible=sameDeck(player,state)&&q.z>=16&&q.z<=62&&Math.abs(q.x)<17;
  const near=!!status.repaired&&(mode==='patrouille'||mode==='indisponible'?localVisible:Math.abs((player.elevation??player.y??0)-state.elevation)<4.0&&dist(player,state)<18);
  if(near&&!loaded&&!loading&&!error)void load();
  const rendered=near&&loaded&&(firstShown||dist(player,state)>1.02);
  root.visible=rendered;collider.noCollision=!rendered;
  if(!rendered)return;
  firstShown=true;
  if(t<talkUntil||mode==='arrivé'){state.moving=false;if(mode==='arrivé'&&recall.snapshot().purpose==='radio'){const a=Math.atan2(-(-9.89-state.x),-(47.25-state.z));const d=Math.atan2(Math.sin(a-state.yaw),Math.cos(a-state.yaw));state.yaw+=Math.max(-2.2*dt,Math.min(2.2*dt,d));}}
  else if(mode==='patrouille'||mode==='indisponible')stepRDResident(state,dt,{player,clear:(p,n)=>navigation.free(n.x,n.z,n.elevation)&&navigation.clear(p,n)});
  root.position.set(state.x,state.y,state.z);root.rotation.y=state.yaw;
  collider.x=state.x;collider.z=state.z;collider.y=collider.elevation=state.elevation;
  const clip=state.moving?walk:idle;
  if(activeClip!==clip){clip.reset().setEffectiveWeight(1).play();clip.crossFadeFrom(activeClip,.18,false);activeClip=clip;}
  mixer.update(Math.max(0,Math.min(dt,.08)));
  if(face?.emissiveMap){const x=t<talkUntil ? .8 : 0;if(face.emissiveMap.offset.x!==x)face.emissiveMap.offset.x=x;}
 }
 syncDiagnostic();
 return{root,collider,setStatus,update,load,recall:()=>recall.request(state,status.repaired&&!error),radioDuty:()=>recall.request(state,status.repaired&&!error,RADIO_NOX_POINT),occupant:()=>status.repaired?{x:state.x,z:state.z,elevation:state.elevation}:null,speak(seconds=3.4,time=0){talkUntil=time+seconds;},
  snapshot:()=>({found:status.found,repaired:status.repaired,stage:status.stage,shown,reserve:status.reserve,recall:recall.snapshot(),diagnostic:diagnostic.visible,visible:root.visible,loaded,error,state:root.visible?(state.moving?'walk':'idle'):status.repaired?'standby':'diagnostic',position:{x:state.x,z:state.z,elevation:state.elevation}}),
  dispose(){gone=true;syncDiagnostic();root.visible=false;collider.noCollision=true;mixer?.stopAllAction();scene.remove(root);removeModel(model);}
 };
}
