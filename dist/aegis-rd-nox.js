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
export function planRDRecallRoute(navigation,layout,from,to=RD_NOX_RECALL_TARGET,tr=createRefugeTraversal(layout??{}),{logistics=false,direct=false}={}){
 if(!navigation||!layout||![to?.x,to?.z,to?.elevation].every(Number.isFinite)||!navigation.free(to.x,to.z,to.elevation))return null;
 if(logistics){const l=rdLocal(to.x,to.z);if(l.x< -15.1||l.x>32||l.z<20||l.z>74||Math.abs(to.elevation+4.6)>.3)return null;}
 else if(!navigation.inRoom(to,dist(to,RADIO_NOX_POINT)<.01&&sameDeck(to,RADIO_NOX_POINT)?RADIO_ROOM:'atelier'))return null;
 const raw=logistics&&direct?[to]:navigation.path(from,to);
 if(!raw?.length||dist(raw.at(-1),to)>.2)return null;
 const fixed=layout.colliders.filter(b=>solidCollider(b)&&!b.walkableSurface&&b.kind!=='deck');
 const points=[];let a=from,last=from;
 for(const b of raw){
  const dy=(b.elevation??0)-(a.elevation??0),n=Math.max(1,Math.ceil(Math.hypot(dist(a,b),dy)/.13));
  for(let i=1;i<=n;i++){
   const u=i/n,p={x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u},v=support(tr,p,a.elevation+dy*u);
   if(!v)return null;
   const q={...p,y:v.height,elevation:v.height};
   if(Math.abs(q.elevation-last.elevation)>.42||blocked(q,fixed)||logistics&&direct&&!navigation.free(q.x,q.z,q.elevation))return null;
   if((layout.doors||[]).some(d=>d.manual&&d.id!=='aegis-apartment'&&Math.abs((d.y||0)-q.elevation)<.55&&Math.abs(q[d.axis||'z']-d[d.axis||'z'])<.43&&Math.abs(q[d.axis==='x'?'z':'x']-d[d.axis==='x'?'z':'x'])<d.width*.5+.35))return null;
   points.push(q);last=q;
  }
  a=b;
 }
 return points;
}
export function createRDRecall(navigation,layout,{doorStates=()=>[],doorBodies=()=>[],openDoor=()=>{},airlock=null,logisticsDoors=()=>[],traversal=createRefugeTraversal(layout??{})}={}){
 let phase='patrouille',reason=null,route=[],index=0,purpose='atelier',target=null,transport='walk',finalYaw=null,canStep=null;
 const doors=layout?.doors||[];
 const stateOf=()=>({phase,reason,purpose,target:target?{...target}:null,transport,finalYaw,remaining:phase==='rappel'?Math.round(Math.max(0,route.length-index)*.13):0});
 function request(state,allowed,destination=RD_NOX_RECALL_TARGET,options={}){
  const task=options.logistics?'logistics':dist(destination,RADIO_NOX_POINT)<.01&&sameDeck(destination,RADIO_NOX_POINT)?'radio':'atelier';
  const yaw=Number.isFinite(options.yaw)?options.yaw:null;
  const pace=options.transport==='pull'?'pull':options.transport==='push'?'push':options.transport==='carry'?'carry':'walk';
  destination={...destination,y:destination.y??destination.elevation,elevation:destination.elevation??destination.y};
  if(!allowed){phase='indisponible';reason='NOX non réparé';return false;}
  if((phase==='rappel'||phase==='arrivé')&&purpose===task&&(task!=='logistics'||target&&dist(target,destination)<.035&&sameDeck(target,destination)&&transport===pace&&yaw===finalYaw)){if(task==='logistics'&&typeof options.canStep==='function')canStep=options.canStep;return true;}
  if(task==='radio'&&phase==='rappel'&&purpose==='atelier')return false;
  if(task==='logistics'&&((phase==='rappel'||phase==='arrivé')&&(purpose==='atelier'||purpose==='radio')))return false;
  if(!layout){phase='indisponible';reason='Navigation indisponible';return false;}
  const planned=planRDRecallRoute(navigation,layout,state,destination,traversal,{logistics:task==='logistics',direct:!!options.direct});
  if(!planned?.length){if(task!=='logistics'){phase='indisponible';purpose=task;target=destination;route=[];index=0;}reason='Passage indisponible';return false;}
  route=planned;index=0;target=destination;transport=pace;finalYaw=yaw;canStep=typeof options.canStep==='function'?options.canStep:null;phase='rappel';purpose=task;reason=null;return true;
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
 function treatmentDoor(p,q){
  for(const d of logisticsDoors?.()??[]){
   if(Math.abs((d.y??d.elevation??0)-q.elevation)>.6)continue;
   const axis=d.axis||'z',other=axis==='x'?'z':'x',old=Math.abs(p[axis]-d[axis]);
   if(old>1.3||Math.abs(p[other]-d[other])>d.width/2+.24)continue;
   const forward=route[Math.min(route.length-1,index+10)]??q;
   if((d[axis]-p[axis])*(forward[axis]-p[axis])>0||(q[axis]-d[axis])*(p[axis]-d[axis])<=0){
    if(d.open>=.96)continue;d.request?.();return false;
   }
  }return true;
 }
 function standby(){phase='arrivé';reason=null;purpose='standby';route=[];index=0;target=null;transport='walk';finalYaw=null;canStep=null;return true;}
 function cancel(){return purpose==='logistics'?standby():false;}
 // A user-held workshop recall never expires automatically. Only an explicit
 // service-resume command after arrival releases the same physical NOX.
 function resumeService(){return phase==='arrivé'&&purpose==='atelier'?standby():false;}
 function tick(state,dt,player){
  state.moving=false;
  if(phase!=='rappel')return;
  const elapsed=Math.max(0,Math.min(.08,dt));if(!elapsed)return;
  const goal=route[index];if(!goal){if(finalYaw!==null){const turn=Math.atan2(Math.sin(finalYaw-state.yaw),Math.cos(finalYaw-state.yaw));if(Math.abs(turn)>.035){state.yaw+=Math.max(-3.2*elapsed,Math.min(3.2*elapsed,turn));return;}state.yaw=finalYaw;}phase='arrivé';reason=null;return;}
  const dx=goal.x-state.x,dz=goal.z-state.z,d=Math.hypot(dx,dz);
  if(d<.003){state.elevation=state.y=goal.elevation;if(++index>=route.length&&finalYaw===null){phase='arrivé';reason=null;}return;}
  const speed=transport==='push'||transport==='pull'?.72:transport==='carry'?.84:RECALL_SPEED;
  const f=Math.min(1,speed*elapsed/d),x=state.x+dx*f,z=state.z+dz*f,v=support(traversal,{x,z},state.elevation+(goal.elevation-state.elevation)*f);
  if(!v||Math.abs(v.height-state.elevation)>.42){reason='Palier indisponible';return;}
  const next={x,z,elevation:v.height,y:v.height};
  const yaw=Math.atan2(-dx,-dz)+(transport==='pull'?Math.PI:0);
  const turn=Math.atan2(Math.sin(yaw-state.yaw),Math.cos(yaw-state.yaw));
  state.yaw+=Math.max(-3.2*elapsed,Math.min(3.2*elapsed,turn));
  if(Math.abs(turn)>.35)return;
  if(!sas(state,next)||!ordinaryDoor(state,next)||!treatmentDoor(state,next)||blocked(next,[...doorBodies(),...(airlock?.colliders??[])])){reason='Porte en attente';return;}
  if(player&&sameDeck(player,next)&&dist(player,next)<1.02&&dist(player,next)<=dist(player,state)+1e-5){reason='Passage occupé';return;}
  if(canStep){let ok=false;try{ok=canStep({...state},{...next,yaw:state.yaw},player)!==false;}catch{}if(!ok){reason='Chariot · passage occupé';return;}}
  reason=null;Object.assign(state,next,{moving:true});
  if(f>=1-1e-7){if(++index>=route.length&&finalYaw===null){phase='arrivé';reason=null;state.moving=false;}}
 }
 return{request,tick,cancel,resumeService,snapshot:stateOf,fail(message){phase='indisponible';reason=message;}};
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
export function createRDNox(T,{scene,diagnostic,navigation,layout=null,doorStates,doorBodies,openDoor,airlock,logisticsDoors,onAssembled=()=>{},loadAsset=defaultLoad,onVariant=applyRobotVariant}={}){
 if(!diagnostic)return null;
 const root=new T.Group();root.name='AEGIS ZONE B / NOX-1';root.visible=false;scene.add(root);
 const state=createRDResidentState(),recall=createRDRecall(navigation,layout,{doorStates,doorBodies,openDoor,airlock,logisticsDoors});
 const collider={id:'rd-nox-resident',kind:'refuge-staff',...rdPoint(-2.2,25),hx:.27,hz:.27,height:1.3,noCollision:true,mantle:false,traversalFloor:true,passageDoor:true};
 let status={found:false,repaired:false,stage:0,shown:0,reserve:0},shown=0,model=null,mixer=null,loaded=false,loading=null,error=null,gone=false,activeClip=null,idle=null,walk=null,walkBack=null,walkSpeed=.686,walkBackSpeed=.573,scale=1,talkUntil=0,face=null,firstShown=false;
 let jobId=null,jobTarget=null,jobPose='idle',poseTime=0,poseWeight=0,poseTracks=new Map(),hands={},armChains={},gripTargets=null,lastPoseTrack=null,lastPoseFrame=0;
 function syncDiagnostic(){diagnostic.visible=!!(status.found&&!status.repaired&&!gone);}
 function setStatus(s,{shown:past=shown}={}){
  status=s||status;shown=Math.max(0,Math.min(past,status.stage));
  syncDiagnostic();
  if(!status.repaired){root.visible=false;collider.noCollision=true;clearJob();}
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
    const back=clips.find(c=>c.name==='nox_walkBack');if(back)walkBack=mixer.clipAction(back);
    model.traverse(o=>{const n=o.name||'';if(/(?:Left|Right)Hand$/i.test(n))hands[/Left/i.test(n)?'left':'right']=o;if(/(?:Left|Right)(?:Shoulder|Arm|ForeArm)$/i.test(n)){const side=/Left/i.test(n)?'left':'right',key=/ForeArm$/i.test(n)?'fore':/Shoulder$/i.test(n)?'shoulder':'upper';(armChains[side]??={})[key]=o;}});
    for(const name of ['Pickup','Grab','Hold']){const c=clips.find(x=>x.name===name);if(!c)continue;const tracks=[];for(const k of c.tracks){if(!/\.quaternion$/i.test(k.name))continue;const bind=T.PropertyBinding.parseTrackName(k.name),n=bind.nodeName||'';if(!/(?:Left|Right)(?:Shoulder|Arm|ForeArm|Hand\w*)$/i.test(n))continue;const bone=model.getObjectByName(n);if(bone?.quaternion)tracks.push({bone,eval:k.createInterpolant(new Float32Array(4)),q:new T.Quaternion()});}if(tracks.length)poseTracks.set(name,{tracks,duration:c.duration});}

    idle.play();activeClip=idle;mixer.update(0);root.updateMatrixWorld(true);
    const box=new T.Box3().setFromObject(model,true);
    scale=1.3/Math.max(.5,box.max.y-box.min.y);
    model.scale.setScalar(scale);model.position.y=-box.min.y*scale;
    const def=g.parser?.json?.animations?.find(v=>v.name==='nox_walk');
    walkSpeed=def?.extras?.speed||.686;walkBackSpeed=g.parser?.json?.animations?.find(v=>v.name==='nox_walkBack')?.extras?.speed||.573;walk.timeScale=Math.max(.6,Math.min(1.7,RD_NOX_WALK_SPEED/(walkSpeed*scale)));
    loaded=true;syncDiagnostic();
   }catch(e){
    error=String(e);clearJob();recall.fail('Modèle de NOX indisponible');root.visible=false;collider.noCollision=true;
    if(model){mixer?.stopAllAction();root.remove(model);removeModel(model);model=null;}
   }finally{loading=null;}
  })();
  return loading;
 }
 function clearJob(){const previous=jobId;jobId=null;jobTarget=null;gripTargets=null;jobPose='idle';poseTime=0;recall.cancel();state.moving=false;return previous;}
 function position(){return {x:state.x,y:state.y,z:state.z,elevation:state.elevation,yaw:state.yaw,moving:!!state.moving};}
 function available(){const r=recall.snapshot();return !!status.repaired&&!error&&!gone&&!jobId&&(r.phase==='patrouille'||r.purpose==='standby'||r.purpose==='logistics');}
 function reserve(id){if(typeof id!=='string'||!id)return false;if(jobId===id)return true;if(!available())return false;jobId=id;jobTarget=null;jobPose='idle';poseTime=0;recall.cancel();state.moving=false;return true;}
 function moveTo(id,p,options={}){if(jobId!==id||!status.repaired||error||!p)return false;const target={x:p.x,z:p.z,elevation:p.elevation??p.y,y:p.y??p.elevation};const transport=options.reverse||options.pull||options.transport==='pull'?'pull':options.push||options.transport==='push'?'push':options.transport==='carry'?'carry':'walk';if(!recall.request(state,true,target,{logistics:true,transport,direct:!!options.direct,yaw:options.yaw,canStep:options.canStep}))return false;jobTarget=target;if(options.gesture)pose(id,options.gesture);else if(transport==='push'||transport==='pull')pose(id,'push');else if(transport==='carry')pose(id,'hold');return true;}
 function atTarget(id,target=jobTarget,epsilon=.18){if(jobId!==id||!target)return false;const r=recall.snapshot();return r.phase==='arrivé'&&r.purpose==='logistics'&&sameDeck(state,target)&&dist(state,target)<=epsilon;}
 function pose(id,value){if(jobId!==id||!['idle','pickup','grab','hold','push','drop'].includes(value))return false;if(jobPose!==value){jobPose=value;poseTime=0;}return true;}
 function hand(side='right'){const bone=hands[side];if(!root.visible||!bone)return null;root.updateWorldMatrix(true,true);const v=new T.Vector3();bone.getWorldPosition(v);return {x:v.x,y:v.y,z:v.z};}
 function grip(id,targets){if(jobId!==id||targets!==null&&typeof targets!=='function'&&typeof targets!=='object')return false;gripTargets=targets;return true;}
 // Optional handle contact, solved on the existing Mixamo arm joints AFTER the
 // native unarmed clip. Targets are visual world positions, not robot control.
 const ikV=()=>new T.Vector3(),ikQ=()=>new T.Quaternion();let ik=null;
 function applyGrip(){
  if(!gripTargets||!['hold','push','grab'].includes(jobPose)||!root.visible)return;
  let targets;try{targets=typeof gripTargets==='function'?gripTargets(position()):gripTargets;}catch{return;}if(!targets)return;
  ik??={joint:ikV(),hand:ikV(),goal:ikV(),from:ikV(),to:ikV(),delta:ikQ(),parent:ikQ(),inverse:ikQ(),limited:ikQ()};
  const v=ik;
  for(const side of ['left','right']){const target=targets[side],handBone=hands[side],chain=armChains[side];if(!handBone||!chain?.upper||!chain?.fore||![target?.x,target?.y,target?.z].every(Number.isFinite))continue;
   v.goal.set(target.x,target.y,target.z);root.updateWorldMatrix(true,true);handBone.getWorldPosition(v.hand);
   // Ignore impossible/out-of-contact requests; no stretching or joint teleport.
   chain.upper.getWorldPosition(v.joint);const shoulderDistance=v.goal.distanceTo(v.joint);if(shoulderDistance>.66)continue;
   for(let pass=0;pass<4;pass++)for(const joint of [chain.fore,chain.upper]){
    joint.updateWorldMatrix(true,false);handBone.getWorldPosition(v.hand);joint.getWorldPosition(v.joint);
    if(v.hand.distanceToSquared(v.goal)<.00025)break;
    v.from.copy(v.hand).sub(v.joint);v.to.copy(v.goal).sub(v.joint);if(v.from.lengthSq()<1e-8||v.to.lengthSq()<1e-8)continue;
    v.delta.setFromUnitVectors(v.from.normalize(),v.to.normalize());if(!joint.parent)continue;joint.parent.getWorldQuaternion(v.parent);v.inverse.copy(v.parent).invert();v.delta.premultiply(v.inverse).multiply(v.parent);
    const angle=2*Math.acos(Math.max(-1,Math.min(1,Math.abs(v.delta.w))));if(angle>.45){v.limited.identity().slerp(v.delta,.45/angle);v.delta.copy(v.limited);}
    joint.quaternion.premultiply(v.delta).normalize();joint.updateMatrixWorld(true);
   }
  }
 }
 function poseDuration(action){return action==='pickup'||action==='drop'?poseTracks.get('Pickup')?.duration??1.87:action==='grab'?poseTracks.get('Grab')?.duration??1.33:0;}
 function updatePose(dt){
  const mode=jobPose;const name=mode==='pickup'||mode==='drop'?'Pickup':mode==='grab'?'Grab':mode==='hold'||mode==='push'?'Hold':null;
  const sample=name&&poseTracks.get(name);const target=sample?1:0;poseWeight+=Math.max(-dt*5,Math.min(dt*5,target-poseWeight));
  if(sample){const duration=sample.duration;lastPoseTrack=sample;lastPoseFrame=mode==='drop'?Math.max(0,duration-poseTime):mode==='hold'||mode==='push'?duration*.55:Math.min(duration,poseTime);}
  if(!lastPoseTrack||poseWeight<=0){lastPoseTrack=null;return;}
  for(const a of lastPoseTrack.tracks){a.q.fromArray(a.eval.evaluate(lastPoseFrame));a.bone.quaternion.slerp(a.q,poseWeight);}
 }
 function resumeService(){return !!status.repaired&&!gone&&!error&&!jobId&&recall.resumeService();}
 const logistics={available,reserve,begin:reserve,moveTo,atTarget,pose,position,hand,grip,poseDuration,resumeService,release(id){if(jobId!==id)return false;clearJob();return true;},cancel(id){if(jobId!==id)return false;clearJob();return true;},snapshot:()=>({jobId,available:available(),target:jobTarget?{...jobTarget}:null,pose:jobPose,position:position(),...recall.snapshot()}),status:()=>logistics.snapshot()};
 function update(dt,t,player){
  if(gone||!player)return;
  syncDiagnostic();poseTime+=Math.max(0,Math.min(dt,.08));
  if(status.found&&shown<status.stage&&sameDeck(player,RD_NOX_STATION)&&dist(player,RD_NOX_STATION)<4){
   // The diagnostic shows the current real assembly status in its native
   // panel; record it as seen only when the player is present.
   shown=status.stage;onAssembled(shown);
  }
  const routeState=recall.snapshot(),mode=routeState.phase;
  // Recall progresses offscreen without loading/animating the expensive mesh.
  // If a player is close enough to witness cart handling, hold the real
  // resident's transport until his native mesh/rig is ready.
  const visibleTransport=routeState.purpose==='logistics'&&routeState.transport!=='walk'&&Math.abs((player.elevation??player.y??0)-state.elevation)<4&&dist(player,state)<18;
  if(status.repaired&&mode==='rappel'){if(visibleTransport&&!loaded){state.moving=false;}else recall.tick(state,dt,player);}
  const q=rdLocal(player.x,player.z);
  const localVisible=sameDeck(player,state)&&q.z>=16&&q.z<=62&&Math.abs(q.x)<17;
  const near=!!status.repaired&&(mode==='patrouille'?localVisible:Math.abs((player.elevation??player.y??0)-state.elevation)<4.0&&dist(player,state)<18);
  if(near&&!loaded&&!loading&&!error)void load();
  const rendered=near&&loaded&&(firstShown||dist(player,state)>1.02);
  root.visible=rendered;collider.noCollision=!rendered;
  if(!rendered)return;
  firstShown=true;
  if(t<talkUntil||mode==='arrivé'){state.moving=false;if(mode==='arrivé'&&recall.snapshot().purpose==='radio'){const a=Math.atan2(-(-9.89-state.x),-(47.25-state.z));const d=Math.atan2(Math.sin(a-state.yaw),Math.cos(a-state.yaw));state.yaw+=Math.max(-2.2*dt,Math.min(2.2*dt,d));}}
  else if(mode==='patrouille'&&!jobId)stepRDResident(state,dt,{player,clear:(p,n)=>navigation.free(n.x,n.z,n.elevation)&&navigation.clear(p,n)});
  root.position.set(state.x,state.y,state.z);root.rotation.y=state.yaw;
  collider.x=state.x;collider.z=state.z;collider.y=collider.elevation=state.elevation;
  const clip=state.moving?(recall.snapshot().transport==='pull'&&walkBack?walkBack:walk):idle;
  if(state.moving){const pace=recall.snapshot().transport;const wanted=pace==='push'||pace==='pull'?.72:pace==='carry'?.84:mode==='rappel'?RECALL_SPEED:RD_NOX_WALK_SPEED;clip.timeScale=Math.max(.6,Math.min(1.7,wanted/((clip===walkBack?walkBackSpeed:walkSpeed)*scale)));}
  if(activeClip!==clip){clip.reset().setEffectiveWeight(1).play();clip.crossFadeFrom(activeClip,.18,false);activeClip=clip;}
  const elapsed=Math.max(0,Math.min(dt,.08));mixer.update(elapsed);updatePose(elapsed);applyGrip();
  if(face?.emissiveMap){const x=t<talkUntil ? .8 : 0;if(face.emissiveMap.offset.x!==x)face.emissiveMap.offset.x=x;}
 }
 syncDiagnostic();
 return{root,collider,setStatus,update,load,logistics,resumeService,recall:()=>{clearJob();return recall.request(state,status.repaired&&!error);},radioDuty:()=>jobId?false:recall.request(state,status.repaired&&!error,RADIO_NOX_POINT),occupant:()=>status.repaired?{x:state.x,z:state.z,elevation:state.elevation}:null,speak(seconds=3.4,time=0){talkUntil=time+seconds;},
  snapshot:()=>({found:status.found,repaired:status.repaired,stage:status.stage,shown,reserve:status.reserve,recall:recall.snapshot(),diagnostic:diagnostic.visible,visible:root.visible,loaded,error,state:root.visible?(state.moving?'walk':'idle'):status.repaired?'standby':'diagnostic',position:{x:state.x,z:state.z,elevation:state.elevation},logistics:logistics.snapshot()}),
  dispose(){gone=true;clearJob();syncDiagnostic();root.visible=false;collider.noCollision=true;mixer?.stopAllAction();scene.remove(root);removeModel(model);}
 };
}
