import {createCampaignDamageNano,isHumanNanoEnemy} from './campaign-damage-nano.js';
import {chassisRadius,explosionProfile} from './explosion-profile.js';
// Pink Wars — shared robot damage/destruction visual system (GPU instancing).
// Active robots smoke progressively as their hull is damaged. A destroyed robot is
// hit hard: impact flash, ground glow, sparks and torn plating thrown along the shot,
// the chassis knocked off its feet and slammed down in about half a second, then a
// detonation that leaves a scorch mark. No slow power-down.
// No combat damage is applied here: gameplay keeps ownership of kills & scoring.
// Small shared pools protect iPhone/Quest frame time; no per-robot particle meshes.
import {createGrenadeExplosionV4} from './grenade-explosion-v4.js';

const clamp01=n=>Math.min(1,Math.max(0,Number(n)||0));
export function enemyDamageStage(hp,maxHp){
 const total=Math.max(1,Number(maxHp)||1),damage=clamp01(1-Math.max(0,Number(hp)||0)/total);
 if(damage<.18)return {damage,stage:0,smoke:0,sparks:0,interval:Infinity};
 if(damage<.42)return {damage,stage:1,smoke:1,sparks:0,interval:.85};
 if(damage<.68)return {damage,stage:2,smoke:2,sparks:1,interval:.49};
 if(damage<.87)return {damage,stage:3,smoke:3,sparks:2,interval:.29};
 return {damage,stage:4,smoke:4,sparks:3,interval:.17};
}
export function robotDeathDuration(form='stalker'){
 return form==='probe'?.40:['sentinel','se04'].includes(form)?.86:['brute','bulwark'].includes(form)?.70:.54;
}
// Knock-back of the chassis on the killing hit (m/s along the shot, lift in m/s, tumble in rad).
export function robotKnockback(form='stalker'){
 if(form==='probe')return {speed:7.5,lift:1.2,tumble:2.6,chunks:7};
 if(['sentinel','se04','prime'].includes(form))return {speed:1.0,lift:.38,tumble:1.15,chunks:18};
 if(form==='brute'||form==='bulwark')return {speed:1.95,lift:.77,tumble:1.3,chunks:14};
 return {speed:3.85,lift:1.9,tumble:1.5,chunks:10};
}

// Secondary particles share the same visual envelope as its main blast and audio.
export function robotBlastProfile(form='stalker',worldScale=1){
 const scale=typeof worldScale==='number'?(Number.isFinite(worldScale)&&worldScale>0?worldScale:1):worldScale||1;
 const radius=chassisRadius(form,scale),power=radius/3.8,duration=explosionProfile(radius).duration;
 return {radius,power,duration,density:Math.min(1,.17+.12*radius),
  sparks:Math.round(4+radius*2.2),chunks:Math.round(4+radius*2.2)};
}

// Chassis-local failure contacts. The game uses form='seer' for RECO1 and
// form='bulwark' for Rempart. Local forward is -Z, unlike their asset bind pose.
// Sentinel's sensor is actually 4.04m high; generic 1.7m offsets miss its head.
export const ROBOT_FAILURE_CONTACTS=Object.freeze({
 seer:Object.freeze([[0,1.17,-.24],[0,1.69,-.11],[-.27,.62,-.02],[.30,1.24,-.15],[.40,1.34,-.44]]),
 brute:Object.freeze([[0,1.56,-.37],[0,2.05,-.28],[-.69,.91,-.14],[.75,1.24,-.12],[-1.03,1.62,-.22]]),
 bulwark:Object.freeze([[0,1.22,-.26],[0,1.738,-.25],[-.46,.66,-.10],[.47,1.20,-.13],[.53,1.24,-.46]]),
 sentinel:Object.freeze([[0,2.74,-.62],[0,4.04,-.64],[-.90,1.27,-.35],[1.02,3.18,-.13],[1.43,2.42,-1.15]]),
 probe:Object.freeze([[0,.22,-.15],[0,.48,-.52],[-.42,.11,0],[.42,.11,0],[0,.18,-.70]]),
 default:Object.freeze([[0,1.03,-.15],[0,1.75,-.18],[-.40,.70,0],[.43,.92,-.10],[.52,1.27,-.40]])
});
export const robotFailureCategory=form=>
 form==='seer'?'RECO1':form==='brute'?'BRUTE':form==='bulwark'?'REMPART':form==='sentinel'?'SENTINEL':'GENERIC';
export function electricFailureAnchor(e={},slot=0,model=null,scratch=null){
 const contacts=ROBOT_FAILURE_CONTACTS[e.form]||ROBOT_FAILURE_CONTACTS.default;
 const index=Math.abs(Math.trunc(Number(slot)||0))%contacts.length;
 const [lx,ly,lz]=contacts[index];
 const anchored=model?.userData?.damageJoints?.[index];
 if(anchored?.bone&&scratch?.set){
  const p=anchored.bone.localToWorld(scratch.set(...anchored.offset));
  return {x:p.x,y:p.y,z:p.z};
 }
 // The model transform contains enemy/elite scale and yaw. Apply it when
 // available to keep bursts on articulated meshes, not arbitrary world space.
 if(model?.localToWorld&&scratch?.set){
  const p=model.localToWorld(scratch.set(lx,ly,lz));
  return {x:p.x,y:p.y,z:p.z};
 }
 const scale=(e.elite&&e.form!=='probe'?1.3:e.elite?1.13:1)*(Number(e.roomScale)||1);
 const yaw=Number(e.yaw)||0,c=Math.cos(yaw),s=Math.sin(yaw);
 return {x:(Number(e.x)||0)+(c*lx+s*lz)*scale,
   y:(Number(e.elevation)||0)+ly*scale,
   z:(Number(e.z)||0)+(-s*lx+c*lz)*scale};
}
// Scripted, irregular shutdown discharges; no full-screen flashes.
export const SHUTDOWN_CUES=Object.freeze([
 Object.freeze({at:.11,count:5}),Object.freeze({at:.30,count:8}),
 Object.freeze({at:.55,count:6}),Object.freeze({at:.81,count:10}),
 Object.freeze({at:.965,count:15})
]);
export function robotOpticPower(t,seed=0){
 t=clamp01(t);
 const flicker=Math.sin(t*19+seed*1.8)*Math.sin(t*31+seed*.7);
 return Math.max(.025,(1-t*.97)*(.47+.41*Math.max(0,flicker)));
}

// Query the level geometry rather than assuming every flying robot hovers two metres above ground.
export function robotFallGround(game,x,y,z){
 const floor=game?.groundHeight?.(x,z,y);
 return Number.isFinite(floor)?Math.min(floor,y):y;
}

export function createEnemyDestructionFX(T,scene,{camera=null,low=false,maxDeaths=8,maxParticles=160,onSound=null,surfaceAt=null,disposeActor=null}={}){
 const tracksSurface=typeof surfaceAt==='function',nano=createCampaignDamageNano(T,scene,{camera,low});
 const budget=low?Math.min(75,maxParticles):maxParticles,limit=low?Math.min(4,maxDeaths):maxDeaths;
 const smokeTex=(()=>{
  const s=64,d=new Uint8Array(s*s*4);
  for(let y=0;y<s;y++)for(let x=0;x<s;x++){
   const u=(x-s*.5)/(s*.5),v=(y-s*.5)/(s*.5),r=Math.hypot(u,v),
     noise=.07*Math.sin(x*.37+y*.16)+.05*Math.sin(y*.43-x*.13);
   const a=clamp01((1.04-r+noise)/.49);
   const off=(y*s+x)*4,c=72+Math.floor(16*Math.sin(x*.13+y*.17));
   d[off]=c;d[off+1]=c+3;d[off+2]=c+9;d[off+3]=Math.floor(180*a*a);
  }
  const t=new T.DataTexture(d,s,s,T.RGBAFormat);t.minFilter=T.LinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t;
 })();
 const puffGeo=new T.PlaneGeometry(1,1),sparkGeo=new T.TetrahedronGeometry(.04,0),
   arcGeo=new T.BoxGeometry(.026,.26,.026);
 const puffMat=new T.MeshBasicMaterial({map:smokeTex,transparent:true,opacity:.58,depthWrite:false,side:T.DoubleSide,toneMapped:false});
 const sparkMat=new T.MeshBasicMaterial({color:0xffbd6d,transparent:true,opacity:.94,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
 const arcMat=new T.MeshBasicMaterial({color:0xc2eeff,transparent:true,opacity:.97,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
 const smoke=new T.InstancedMesh(puffGeo,puffMat,budget),sparks=new T.InstancedMesh(sparkGeo,sparkMat,budget),
   arcs=new T.InstancedMesh(arcGeo,arcMat,budget);
 // Kill burst pools: flash and ground glow (additive billboards), torn plating, scorch marks.
 const glowTex=(()=>{
  const n=64,d=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const r=Math.hypot(x-n*.5,y-n*.5)/(n*.5),a=clamp01(1-r),off=(y*n+x)*4;
   d[off]=255;d[off+1]=168;d[off+2]=70;d[off+3]=Math.floor(255*a*a);
  }
  const t=new T.DataTexture(d,n,n,T.RGBAFormat);t.minFilter=T.LinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t;
 })();
 const burstBudget=low?64:200,chunkGeo=new T.BufferGeometry();
 // Bent panel, chipped corner and folded lip. Flat normals read as different facets mid-flight.
 const corners=[[-.077,.01,-.09],[.042,.02,-.08],[.071,0,-.045],[.065,-.01,.082],[-.045,.012,.097],[-.065,-.025,.082],[.055,-.05,.072]];
 const indices=[0,1,2,0,2,4,2,3,4,4,3,5,5,3,6];
 chunkGeo.setAttribute('position',new T.Float32BufferAttribute(indices.flatMap(i=>corners[i]),3));
 chunkGeo.computeVertexNormals();
 const flashMat=new T.MeshBasicMaterial({map:smokeTex,color:0xffe2b0,transparent:true,opacity:.95,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false});
 const glowMat=new T.MeshBasicMaterial({map:glowTex,color:0xffc890,transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false});
 const chunkMat=new T.MeshStandardMaterial({color:0x71777e,metalness:.45,roughness:.55,side:T.DoubleSide,flatShading:true});
 const scorchMat=new T.MeshBasicMaterial({map:smokeTex,color:0x050608,transparent:true,opacity:.7,depthWrite:false,side:T.DoubleSide,toneMapped:false});
 const flashes=new T.InstancedMesh(puffGeo,flashMat,burstBudget),glows=new T.InstancedMesh(puffGeo,glowMat,burstBudget),
   chunks=new T.InstancedMesh(chunkGeo,chunkMat,burstBudget),scorches=new T.InstancedMesh(puffGeo,scorchMat,low?6:12);
 for(const mesh of [scorches,chunks,glows,flashes]){mesh.count=0;mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh);}
 scorches.renderOrder=2;glows.renderOrder=9;flashes.renderOrder=10;
 const burst=[],flatAxis=new T.Vector3(1,0,0);
 function push(kind,x,y,z,size,life,xv=0,yv=0,zv=0,floor=0,impact=null){
  const cap=kind==='scorch'?(low?6:12):burstBudget;
  if(burst.filter(b=>b.kind===kind).length>=cap){const i=burst.findIndex(b=>b.kind===kind);if(i>=0)burst.splice(i,1);}
  burst.push({kind,x,y,z,size,life,age:0,xv,yv,zv,floor,impact,angle:rnd()*Math.PI*2,spin:(rnd()-.5)*18});
 }
 // Everything that leaves the chassis at once: flash, glow, sparks and plating thrown along (dx,dz).
 function rupture(x,y,z,floor,dx,dz,power=1,count=10,impact=null,sparksCount=14){
  push('flash',x,y,z,2.1*power,.11);if(Number.isFinite(floor))push('glow',x,floor+.04,z,6*power,.32);
  const n=low?Math.ceil(count*.55):count;
  for(let i=0;i<n;i++){
   const a=rnd()*Math.PI*2,side=(1.6+rnd()*3.4)*Math.sqrt(power),along=2.5+rnd()*5.5;
   push('chunk',x+(rnd()-.5)*.4,y+(rnd()-.3)*.7,z+(rnd()-.5)*.4,(.62+rnd()*1.08)*Math.sqrt(power),1.5+rnd()*.9,
     dx*along+Math.cos(a)*side,2.2+rnd()*4.6,dz*along+Math.sin(a)*side,floor,impact);
  }
  for(let i=0;i<(low?Math.ceil(sparksCount*.46):sparksCount);i++){
   if(particles.length>=budget)break;
   particles.push({kind:'spark',x,y,z,xv:dx*(3+rnd()*7)+(rnd()-.5)*6,yv:1.5+rnd()*5,zv:dz*(3+rnd()*7)+(rnd()-.5)*6,life:.3+rnd()*.4,age:0,size:.11+rnd()*.06,angle:rnd()*6.28});
  }
 }
 for(const mesh of [smoke,sparks,arcs]){mesh.count=0;mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh);}
 smoke.renderOrder=7;sparks.renderOrder=8;arcs.renderOrder=9;
 const particles=[],timers=new Map(),deaths=[];
 const eyeStates=new WeakMap();
 let soundHandler=typeof onSound==='function'?onSound:null;
 const soundFaultAt=new Map();
 function sound(kind,details){try{soundHandler?.(kind,details);}catch(error){console.warn?.('robot sound',error)}}
 const pos=new T.Vector3(),sc=new T.Vector3(),matrix=new T.Matrix4(),rotation=new T.Quaternion();
 const tiltAxis=new T.Vector3(.8,.4,.7),anchorScratch=new T.Vector3();
 let elapsed=0;
 const blastOptions={camera,maxBlasts:low?2:4,quality:low?'low':'normal'};
 const explosions=createGrenadeExplosionV4(T,scene,blastOptions);
 const rnd=()=>Math.random();
 function emit(kind,x,y,z,size=.2){
  if(particles.length>=budget)return;
  const electrical=kind==='arc',metal=kind==='spark'||electrical;
  particles.push({kind,x,y,z,
    xv:(rnd()-.5)*(electrical?4.8:metal?3.8:.36),
    yv:electrical?1.6+rnd()*3.5:metal?1.8+rnd()*3:.45+rnd()*.8,
    zv:(rnd()-.5)*(electrical?4.8:metal?3.8:.36),
    life:electrical?.085+rnd()*.20:metal?.28+rnd()*.37:.85+rnd()*.68,
    age:0,size,angle:rnd()*Math.PI*2});
 }
 function powerEyes(model,power){
  const eye=model?.userData?.optics;if(!eye)return;
  let base=eyeStates.get(eye);
  if(!base){base={opacity:eye.opacity,transparent:eye.transparent,depthWrite:eye.depthWrite};eyeStates.set(eye,base);}
  if(power>=.999){
    eye.opacity=base.opacity;
    if(eye.transparent!==base.transparent||eye.depthWrite!==base.depthWrite){
      eye.transparent=base.transparent;eye.depthWrite=base.depthWrite;eye.needsUpdate=true;
    }
    return;
  }
  if(!eye.transparent||eye.depthWrite){eye.transparent=true;eye.depthWrite=false;eye.needsUpdate=true;}
  eye.opacity=base.opacity*Math.max(.035,power);
 }
 function electricBurst(e,count=6,size=.11,model=null){
  for(let i=0;i<count;i++){
    const at=electricFailureAnchor(e,i%5,model,anchorScratch);
    // Four actuator/head/weapon failure points, with minimal positional jitter.
    emit('arc',at.x+(rnd()-.5)*.16,at.y+(rnd()-.5)*.12,at.z+(rnd()-.5)*.16,size);
    if(i%3===0)emit('spark',at.x,at.y,at.z,size*.75);
  }
 }
 function mark(e,model,dt=0){
  if(!e||!model)return;
  nano.mark(e,model);
  if(isHumanNanoEnemy(e,model))return;
  // Tell before a shot: the muzzle glows brighter during the last quarter second of the charge.
  const charge=Number(e.chargeProgress)||0;
  if(charge>.05){const at=electricFailureAnchor(e,4,model,anchorScratch);push('flash',at.x,at.y,at.z,.3+charge*.6,.05);}
  const stage=enemyDamageStage(e.hp,e.maxHp);
  if(stage.stage===0){timers.delete(e.id);soundFaultAt.delete(e.id);powerEyes(model,1);return;}
  const critical=stage.stage>=3;
  // Power failure affects the robot's own optics material, never shared armor.
  powerEyes(model,critical?(.15+.62*Math.abs(Math.sin(elapsed*5.1+e.id)*Math.sin(elapsed*2.4+e.id*.31)))*(.68+stage.damage*.26):1);
  // A hard cap on emission distance and per-robot frequency limits GPU uploads.
  if(camera?.position&&Math.hypot((e.x||0)-camera.position.x,(e.z||0)-camera.position.z)>(low?46:75))return;
  const next=timers.get(e.id)||0;
  if(elapsed<next)return;
  timers.set(e.id,elapsed+stage.interval*(.84+rnd()*.32));
  const cat=robotFailureCategory(e.form),massive=cat==='BRUTE'||cat==='REMPART'||cat==='SENTINEL';
  const smokeSize=(massive?.29:.24)+.07*stage.stage;
  for(let i=0;i<stage.smoke;i++){
    const at=electricFailureAnchor(e,(i+stage.stage)%5,model,anchorScratch);
    emit('smoke',at.x+(rnd()-.5)*.20,at.y+(rnd()-.5)*.18,at.z+(rnd()-.5)*.20,smokeSize+rnd()*.12);
  }
  // Live electrical failures use the anchored Nano Sparks V2 library.
  // Critical machine faults: limit repeated sounds per robot even at 120fps.
  if(stage.stage>=3&&elapsed>=(soundFaultAt.get(e.id)||0)){
    sound('fault',{id:e.id,x:e.x,y:(e.elevation||0)+1.2,z:e.z,form:e.form,damage:stage.damage});
    soundFaultAt.set(e.id,elapsed+(stage.stage===4?.70:1.15)+rnd()*.22);
  }
 }
 const fallen=[],retireRobot=model=>{if(disposeActor)disposeActor(model);else model.removeFromParent();},release=f=>{if(disposeActor)disposeActor(f.model);else if(f.model.userData.dispose)f.model.userData.dispose();else f.model.removeFromParent();};
 function kill(model,{id=null,form:modelForm,x,y,z,groundY=null,from=null}={}){
  if(!model)return;
  // Un soldat humain n'explose pas : il s'effondre avec sa propre animation et reste au sol quelques secondes.
  if(model.userData?.human&&model.userData.die){if(id!==null){timers.delete(id);soundFaultAt.delete(id);}if(Number.isFinite(groundY))model.position.y=groundY;model.userData.die();fallen.push({model,age:0});while(fallen.length>limit)release(fallen.shift());return;}
  const form=modelForm||model.userData?.form||'stalker';
  const profile=robotBlastProfile(form,model.getWorldScale?.(anchorScratch)||model.scale);
  if(id!==null){timers.delete(id);soundFaultAt.delete(id);}
  const p=model.position,kb=robotKnockback(form),record={
   model,form,profile,age:0,duration:robotDeathDuration(form),
   x:Number.isFinite(x)?x:p.x,z:Number.isFinite(z)?z:p.z,
   y:Number.isFinite(groundY)?groundY:tracksSurface?surfaceAt(p.x,p.z,p.y):p.y,
   startY:p.y,initialX:model.rotation.x,initialZ:model.rotation.z,
   dir:(Math.random()>.5?1:-1),nextCue:0,seed:Number.isFinite(id)?id:Math.round(rnd()*100),
  };
  // The cutout cannot disappear before the visible downward travel reaches
  // its authored landing plane, especially on airborne chassis.
  const altitude=Number.isFinite(record.y)?record.startY-record.y:0;
  if(altitude>.001){
   const gravity=form==='probe'?16:19;
   record.duration=Math.max(record.duration,(kb.lift+Math.sqrt(kb.lift**2+2*gravity*altitude))/gravity+.02);
  }
  // Thrown away from whoever fired (the camera unless the level says otherwise).
  const origin=from||camera?.position||null;let dx=0,dz=0;
  if(origin&&Number.isFinite(origin.x)&&Number.isFinite(origin.z)){dx=record.x-origin.x;dz=record.z-origin.z;const len=Math.hypot(dx,dz);if(len>.01){dx/=len;dz/=len;}else dx=dz=0;}
  Object.assign(record,{dx,dz,vx:dx*kb.speed,vz:dz*kb.speed,vy:kb.lift,tumble:kb.tumble,landed:false});
  model.position.set(record.x,record.startY,record.z);
  deaths.push(record);
  electricBurst({form,x:record.x,z:record.z,elevation:record.startY,yaw:model.rotation.y||0},low?5:9,.12,model);
  const heavy=form==='sentinel'||form==='brute'||form==='bulwark';
  rupture(record.x,record.startY+(form==='probe'?.3:heavy?1.5:1.15),record.z,record.y,dx,dz,profile.power,profile.chunks,null,profile.sparks);
  while(deaths.length>limit){
   const old=deaths.shift();retireRobot(old.model);
  }
 }
 // Scripted mission props keep their authored collapse; add the same falling debris and audio
 // without replacing that model or owning its visibility.
 function detonate(id,form,x,y,z,groundY,profile){
  const source={id,form,x,y,z,groundY,radius:profile.radius,density:profile.density};
  explosions.spawn(source);
  sound('blast',source);
 }
 function burstAt(event,groundY){
  const {x,y,z,form='synth'}=event;
  if(![x,y,z].every(Number.isFinite))return false;
  const floor=Number.isFinite(groundY)?Math.min(y,groundY):y;
  const profile=robotBlastProfile(form,event.scale??(event.elite?1.3:1));
  rupture(x,y,z,floor,0,0,profile.power,profile.chunks,null,profile.sparks);
  detonate(event.id,form,x,y,z,floor,profile);
  return true;
 }
 function update(dt=0){
  const delta=Math.min(.065,Math.max(0,Number(dt)||0));elapsed+=delta;nano.update(delta);
  for(let i=fallen.length-1;i>=0;i--){const f=fallen[i];f.age+=delta;f.model.userData.update?.(delta);if(f.age>7)release(fallen.splice(i,1)[0]);}
  for(let i=deaths.length-1;i>=0;i--){
   const d=deaths[i];d.age+=delta;
   const t=clamp01(d.age/d.duration);
   const flying=d.form==='probe',heavy=['sentinel','se04','brute','bulwark','prime'].includes(d.form);
   // Massive chassis buckle before turning; light frames still collapse immediately.
   // Visual corpse only: no force applied to live game actors.
   const fall=heavy?t*t*(3-2*t):1-(1-t)*(1-t)*(1-t);
   // Knocked off its feet: ballistic, tumbling backwards, slammed on the ground and sliding to a stop.
   const drag=Math.exp(-delta*(d.landed?9:1.6));d.vx*=drag;d.vz*=drag;d.vy-=(flying?16:19)*delta;
   d.x+=d.vx*delta;d.z+=d.vz*delta;
   const previousY=d.model.position.y;
   let height=previousY+d.vy*delta;
   if(tracksSurface){
    d.y=surfaceAt(d.x,d.z,Math.max(previousY,height));
    if(!Number.isFinite(d.y)||height>d.y+.10)d.landed=false;
   }
   if(Number.isFinite(d.y)&&height<=d.y){
    height=d.y;
    if(!d.landed){
     d.landed=true;push('glow',d.x,d.y+.04,d.z,1.8,.14);
     for(let n=0;n<(low?2:5);n++)emit('spark',d.x,d.y+.15,d.z,.09);
    }
    d.vy=0;
   }
   const twitch=(1-fall)*Math.sin(d.age*61+d.seed*.8)*.04;
   d.model.rotation.x=d.initialX-fall*d.tumble+twitch;
   d.model.rotation.z=d.initialZ+d.dir*fall*(flying?.9:.38)-twitch*.65;
   powerEyes(d.model,robotOpticPower(t,d.seed)*.7);
   d.model.position.set(d.x,height,d.z);
   const origin={form:d.form,x:d.x,z:d.z,elevation:d.model.position.y,yaw:d.model.rotation.y||0};
   while(d.nextCue<SHUTDOWN_CUES.length&&t>=SHUTDOWN_CUES[d.nextCue].at){
     const cue=SHUTDOWN_CUES[d.nextCue++];
     electricBurst(origin,low?Math.max(2,Math.round(cue.count*.58)):cue.count,.12,d.model);
   }
   if(tracksSurface&&(!Number.isFinite(d.y)||!d.landed)&&d.age>=Math.max(d.duration+.30,1.9)){
    retireRobot(d.model);deaths.splice(i,1);continue;
   }
   if(d.age<d.duration||tracksSurface&&!d.landed){
    if(d.age>.15&&rnd()<delta*(low?8:14)){
      emit('smoke',d.x,d.model.position.y+Math.min(1.7,d.profile.power),d.z,.5*Math.sqrt(d.profile.power));
      electricBurst(origin,low?2:4,.10,d.model);
    }
   }else{
    electricBurst(origin,low?8:16,.17,d.model);
    powerEyes(d.model,.035);
    const profile=d.profile,size=profile.radius;
    detonate(d.seed,d.form,d.x,d.y+size*.16,d.z,d.y,profile);
    rupture(d.x,d.y+.5,d.z,d.y,d.dx*.3,d.dz*.3,profile.power,Math.round(profile.chunks*.8),{id:d.seed,form:d.form,hits:0,nextAt:0},profile.sparks);
    push('scorch',d.x,d.y+.03,d.z,size*.62,9);
    for(let n=0;n<(low?5:11);n++)emit('spark',d.x,d.y+.7,d.z,.12);
    retireRobot(d.model);deaths.splice(i,1);
   }
  }
  for(let i=particles.length-1;i>=0;i--){
   const p=particles[i];p.age+=delta;if(p.age>=p.life){particles.splice(i,1);continue;}
   p.x+=p.xv*delta;p.y+=p.yv*delta;p.z+=p.zv*delta;
   if(p.kind==='spark'||p.kind==='arc')p.yv-=6.6*delta;else p.xv*=.99;
  }
  for(const [type,mesh] of [['smoke',smoke],['spark',sparks],['arc',arcs]]){
   let k=0;
   for(const p of particles){
    if(p.kind!==type)continue;
    const a=1-p.age/p.life,size=p.size*(type==='smoke'?(1+p.age*1.9)*Math.sqrt(a):Math.max(.1,a));
    pos.set(p.x,p.y,p.z);
    if(type==='arc'){
      sc.set(Math.max(.0001,size*.8),Math.max(.0001,size*3.4*a),Math.max(.0001,size*.8));
      tiltAxis.set(Math.sin(p.angle),.3+Math.cos(p.angle*2)*.7,Math.cos(p.angle));
      tiltAxis.normalize?.();rotation.setFromAxisAngle(tiltAxis,p.angle);
    }else{sc.setScalar(Math.max(.0001,size));if(type==='smoke'&&camera)rotation.copy(camera.quaternion);else rotation.identity();}
    matrix.compose(pos,rotation,sc);mesh.setMatrixAt(k++,matrix);
   }
   mesh.count=k;if(k)mesh.instanceMatrix.needsUpdate=true;
  }
  for(let i=burst.length-1;i>=0;i--){
   const b=burst[i];b.age+=delta;if(b.age>=b.life){burst.splice(i,1);continue;}
   if(b.kind!=='chunk')continue;
   const previousY=b.y;
   b.yv-=17*delta;b.x+=b.xv*delta;b.y+=b.yv*delta;b.z+=b.zv*delta;b.angle+=b.spin*delta;
   if(tracksSurface)b.floor=surfaceAt(b.x,b.z,Math.max(previousY,b.y));
   if(Number.isFinite(b.floor)&&b.y<b.floor+.03){
    const impact=b.impact;b.impact=null;
    if(impact&&impact.hits<3&&elapsed>=impact.nextAt){
     impact.hits++;impact.nextAt=elapsed+.075;
     sound('debris',{id:impact.id,x:b.x,y:b.floor+.03,z:b.z,form:impact.form});
    }
    b.y=b.floor+.03;if(Math.abs(b.yv)>1.2){b.yv=-b.yv*.34;b.xv*=.55;b.zv*=.55;b.spin*=.5;}else{b.yv=0;b.xv*=.8;b.zv*=.8;b.spin=0;}}
  }
  for(const [type,mesh] of [['flash',flashes],['glow',glows],['chunk',chunks],['scorch',scorches]]){
   let k=0;
   for(const b of burst){
    if(b.kind!==type)continue;
    const u=b.age/b.life;pos.set(b.x,b.y,b.z);
    if(type==='flash'){sc.setScalar(Math.max(.0001,b.size*(.55+u*.9)*(1-u*u)));if(camera)rotation.copy(camera.quaternion);else rotation.identity();}
    else if(type==='glow'){sc.setScalar(Math.max(.0001,b.size*(1-u*u)));rotation.setFromAxisAngle(flatAxis,-Math.PI/2);}
    else if(type==='scorch'){sc.setScalar(Math.max(.0001,b.size*Math.min(1,u*40)*(u>.75?(1-u)*4:1)));rotation.setFromAxisAngle(flatAxis,-Math.PI/2);}
    else{sc.setScalar(Math.max(.0001,b.size*(u>.8?(1-u)*5:1)));tiltAxis.set(Math.sin(b.angle*.7),.4,Math.cos(b.angle*.7));tiltAxis.normalize?.();rotation.setFromAxisAngle(tiltAxis,b.angle);}
    matrix.compose(pos,rotation,sc);mesh.setMatrixAt(k++,matrix);
   }
   mesh.count=k;if(k)mesh.instanceMatrix.needsUpdate=true;
  }
  explosions.update(delta);
 }
 function reset(){
  if(disposeActor)for(const f of fallen.splice(0))release(f);
  for(const d of deaths)retireRobot(d.model);deaths.length=0;
  timers.clear();soundFaultAt.clear();particles.length=0;burst.length=0;smoke.count=sparks.count=arcs.count=0;flashes.count=glows.count=chunks.count=scorches.count=0;elapsed=0;
  explosions.reset();nano.reset();
 }
 function dispose(){
  for(const f of fallen.splice(0))release(f);
  for(const d of deaths)retireRobot(d.model);deaths.length=0;timers.clear();soundFaultAt.clear();particles.length=0;
  explosions.dispose();nano.dispose();
  for(const m of [smoke,sparks,arcs,flashes,glows,chunks,scorches])scene.remove(m);burst.length=0;
  chunkGeo.dispose();flashMat.dispose();glowMat.dispose();chunkMat.dispose();scorchMat.dispose();glowTex.dispose();
  puffGeo.dispose();sparkGeo.dispose();arcGeo.dispose();puffMat.dispose();sparkMat.dispose();arcMat.dispose();smokeTex.dispose();
 }
 return {mark,kill,burstAt,update,reset,dispose,setSoundHandler:handler=>{soundHandler=typeof handler==='function'?handler:null;},stats:()=>({nano:nano.stats(),damagedParticles:particles.length,electricArcs:particles.filter(p=>p.kind==='arc').length,falling:deaths.length,burst:burst.length,chunks:burst.filter(b=>b.kind==='chunk').length,explosions:explosions.stats().active})};
}
