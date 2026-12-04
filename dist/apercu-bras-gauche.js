import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {graphicsProfile,createCompatibleRenderer,rendererBackend} from './renderer-policy.js';
import {installPinkWarsSoldier} from './level2-player.js';
import {poseUnarmedForInspection} from './rlh-firefighter.js';
import {createGlove,GRIP} from './hands.js';
import {attachArmModule,armAccent} from './hero-arm-module.js';
import {createArmCannonFX,ENERGY_BALL} from './energy-ball-fx.js';
import {createGrappleHook} from './grapple-model.js';

// Aperçu AVANT intégration : module d'avant-bras gauche (grappin + petit canon à énergie) et boules électriques, sur les
// deux héroïnes en tenue 6. Cette page n'est reliée à aucun menu et ne modifie pas le jeu.
const $=id=>document.getElementById(id),section=document.querySelector('section'),canvas=document.querySelector('canvas'),params=new URLSearchParams(location.search),rigs=[];
const WALL_Z=-9,CYCLE={fire:2.3,grapple:2.6,rest:1};
let scene,renderer,camera,mode='fire',view='close',focus=0,angle=0,drag=null,ready=false,slow=false,clock=0,manual=false;
const tmp=new T.Vector3(),up=new T.Vector3(0,1,0);

function orient(bone,child,to){bone.updateWorldMatrix(true,true);const s=bone.getWorldPosition(new T.Vector3()),from=child.getWorldPosition(new T.Vector3()).sub(s),d=to.clone().sub(s);if(from.lengthSq()<1e-9||d.lengthSq()<1e-9)return;const w=bone.getWorldQuaternion(new T.Quaternion()),parent=bone.parent.getWorldQuaternion(new T.Quaternion()).invert();bone.quaternion.copy(parent.multiply(new T.Quaternion().setFromUnitVectors(from.normalize(),d.normalize()).multiply(w)));bone.updateWorldMatrix(false,true);}
// Left arm straight towards the target, forearm rolled so the cannon is on top, open hand palm down in the axis.
function aimLeftArm(r,target){
 const {model}=r,arm=model.arms[0],glove=r.gloves[0];poseUnarmedForInspection(model,r.gloves);
 arm.upper.updateWorldMatrix(true,true);const shoulder=arm.upper.getWorldPosition(new T.Vector3()),elbow=arm.fore.getWorldPosition(new T.Vector3()),wrist=arm.hand.getWorldPosition(new T.Vector3());
 const u=shoulder.distanceTo(elbow),v=elbow.distanceTo(wrist),dir=target.clone().sub(shoulder).normalize(),reach=u+v-.012,along=(u*u-v*v+reach*reach)/(2*reach);
 const pole=new T.Vector3(0,-1,0).addScaledVector(dir,dir.y).normalize(),joint=shoulder.clone().addScaledVector(dir,along).addScaledVector(pole,Math.sqrt(Math.max(0,u*u-along*along)));
 orient(arm.upper,arm.fore,joint);
 // The forearm itself (hence the cannon, parallel to it) points at the target.
 const elbowNow=arm.fore.getWorldPosition(new T.Vector3());orient(arm.fore,arm.hand,elbowNow.clone().addScaledVector(target.clone().sub(elbowNow).normalize(),v));
 // Roll the forearm about its own axis: cannon muzzle straight above the axis.
 const e=arm.fore.getWorldPosition(new T.Vector3()),w=arm.hand.getWorldPosition(new T.Vector3()),axis=w.clone().sub(e).normalize();
 const m=r.arm.cannon.muzzle.getWorldPosition(new T.Vector3()).sub(e);m.addScaledVector(axis,-m.dot(axis)).normalize();const want=up.clone().addScaledVector(axis,-up.dot(axis)).normalize();
 const roll=Math.atan2(m.clone().cross(want).dot(axis),m.dot(want)),q=new T.Quaternion().setFromAxisAngle(axis,roll);
 const world=arm.fore.getWorldQuaternion(new T.Quaternion()),parent=arm.fore.parent.getWorldQuaternion(new T.Quaternion()).invert();arm.fore.quaternion.copy(parent.multiply(q.multiply(world)));arm.fore.updateWorldMatrix(false,true);
 // Glove: fingers along the forearm, back of the hand up (the cannon's side). RLH frame: +Y fingers, +Z knuckles; left = mirror.
 const root=model.root;root.updateMatrixWorld(true);const inv=new T.Quaternion().copy(root.getWorldQuaternion(new T.Quaternion())).invert();
 const fingers=axis.clone().applyQuaternion(inv),knuckles=want.clone().negate().applyQuaternion(inv),S=new T.Vector3(-1,1,1);
 const Y=fingers.multiply(S).normalize(),Z=knuckles.multiply(S).normalize(),X=new T.Vector3().crossVectors(Y,Z).normalize();Z.crossVectors(X,Y).normalize();
 const native=glove.userData.rlh;native.scale.x=Math.abs(native.scale.x);
 const adapter=new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z)).multiply(native.quaternion.clone().invert()));adapter.premultiply(new T.Matrix4().makeScale(-1,1,1));
 adapter.decompose(new T.Vector3(),glove.quaternion,glove.scale);glove.userData.animate({grip:0,relax:.25},.016);
 const p=root.worldToLocal(arm.hand.getWorldPosition(new T.Vector3()));glove.userData.setBasePosition(p.sub(new T.Vector3(...GRIP.wrist).multiply(glove.scale).applyQuaternion(glove.quaternion)).toArray());glove.visible=true;
 root.updateMatrixWorld(true);
}
function hideOldForearmGear(model){
 // The stage-2 projector and the stage-4 launcher sat on the same forearm: the module replaces them in outfit 6.
 const bone=model.actor.bone('LeftForeArm');for(const g of bone.children)if(g.userData.outfitStage===2||g.userData.outfitStage===4)g.userData.outfitMax=5;
 model.shadowUnit.outfits.refreshUltimate();
}
async function boot(){try{
 const graphics=graphicsProfile({userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu,rendererHint:params.get('renderer')},'balanced');
 const made=await createCompatibleRenderer({canvas,WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile:graphics});renderer=made.renderer;
 scene=new T.Scene();scene.background=new T.Color(0x0a0f18);scene.fog=new T.Fog(0x0a0f18,9,26);
 scene.add(new T.HemisphereLight(0xc8d8ff,0x2a2632,2.1));const front=new T.DirectionalLight(0xffffff,2.2);front.position.set(1.5,3,-6);scene.add(front);const key=new T.DirectionalLight(0xffffff,3.2);key.position.set(-3,5,-4);scene.add(key);const rim=new T.DirectionalLight(0x9cc4ff,2.2);rim.position.set(3,3,4);scene.add(rim);
 const env=document.createElement('canvas');env.width=256;env.height=128;const c=env.getContext('2d');c.fillStyle='#4e5d70';c.fillRect(0,0,256,128);c.fillStyle='#e6efff';c.fillRect(0,20,256,24);c.fillStyle='#141a22';c.fillRect(0,90,256,38);const envTex=new T.CanvasTexture(env);envTex.colorSpace=T.SRGBColorSpace;envTex.mapping=T.EquirectangularReflectionMapping;scene.environment=envTex;scene.environmentIntensity=.6;
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1;camera=new T.PerspectiveCamera(34,1,.03,80);
 // Firing range: floor, target wall with panels, both heroes at their usual places.
 const floor=new T.Mesh(new T.PlaneGeometry(40,40),new T.MeshStandardMaterial({color:0x151b24,roughness:.62,metalness:.35}));floor.rotation.x=-Math.PI/2;scene.add(floor);
 const wall=new T.Mesh(new T.BoxGeometry(9,4.2,.3),new T.MeshStandardMaterial({color:0x232c38,roughness:.5,metalness:.55}));wall.position.set(0,2.1,WALL_Z-.15);scene.add(wall);
 for(let i=-3;i<=3;i++){const p=new T.Mesh(new T.BoxGeometry(1.1,3.4,.06),new T.MeshStandardMaterial({color:i%2?0x2c3644:0x313d4c,roughness:.45,metalness:.6}));p.position.set(i*1.24,2,WALL_Z+.03);scene.add(p);}
 for(const[hero,x]of[['ghju',.64],['lylu',-.64]]){
  const r=await installPinkWarsSoldier(T,scene,hero),su=r.model.shadowUnit;r.model.root.visible=true;r.model.root.position.x=x;
  r.gloves=[createGlove(r.kit.gloves,{mirror:true,sleeve:false,arm:false}),createGlove(r.kit.gloves,{sleeve:false,arm:false})];r.model.root.add(...r.gloves);
  r.model.setLevel(6);r.arm=attachArmModule(r.model,su.profile==='lylu'?{id:'lylu',masculine:true}:{id:'ghju'});
  await Promise.all([su.gear.ready,su.suit.ready,su.outfits.ready,su.ultimate.ready,su.helmet.faceReady,r.arm.ready]);su.helmet.settle?.();hideOldForearmGear(r.model);
  const accent=armAccent(hero==='lylu'?{id:'lylu'}:{id:'ghju'});r.hero=hero;r.x=x;r.fx=createArmCannonFX(T,{scene,accent,seed:hero==='lylu'?31:7});
  r.hook=createGrappleHook(T);r.hook.setAccent(accent);r.hook.root.visible=false;scene.add(r.hook.root);
  r.cable=new T.Mesh(new T.CylinderGeometry(1,1,1,6),new T.MeshStandardMaterial({color:0x4a5c6b,metalness:.8,roughness:.36}));r.cable.visible=false;scene.add(r.cable);
  r.target=new T.Vector3(x-.32,1.42,WALL_Z);aimLeftArm(r,r.target);rigs.push(r);
  const ring=new T.Mesh(new T.TorusGeometry(.51,.008,6,64),new T.MeshBasicMaterial({color:accent}));ring.rotation.x=-Math.PI/2;ring.position.set(x,.004,0);scene.add(ring);
 }
 ready=true;$('status').hidden=true;setMode('fire');resize();if(!params.has('still'))renderer.setAnimationLoop(frame);
}catch(e){$('status').hidden=false;$('status').textContent=e.message;console.error(e);}}

function resetFX(r){r.anchorSet=false;r.fx.setCharge(0);r.arm.setCharge(0);r.arm.setAnchor?.(true);r.hook.root.visible=false;r.cable.visible=false;}
function setMode(next){mode=next;clock=0;for(const r of rigs){resetFX(r);for(const s of r.fx.shots){s.active=false;s.ball.root.visible=false;for(const t of s.ball.trail)t.visible=false;}}for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
 $('title').textContent=mode==='fire'?'CANON À ÉNERGIE · BOULE ÉLECTRIQUE':'GRAPPIN · ANCRE ET CÂBLE';
 $('description').textContent=mode==='fire'?'Charge de '+ENERGY_BALL.chargeSeconds+' s : les fioles et la lentille s’illuminent, la boule grossit entre les trois électrodes, puis part à '+ENERGY_BALL.speed+' m/s avec des ondes de tir ; impact électrique sur la paroi.':'L’ancre à trois griffes quitte le tube côté auriculaire, le câble se déroule du treuil et s’accroche à la paroi, puis se rembobine.';}
const shotHit=wallZ=>(a,b)=>b.z<=wallZ?{point:new T.Vector3(b.x,b.y,wallZ+.02),normal:new T.Vector3(0,0,1)}:null;
// One timeline per hero (LYLU 0.35 s behind), advanced by dt: the same code drives the live page and the still renders.
function step(dt){
 clock+=dt;
  if(mode==='rest')return;
 for(const [i,r] of rigs.entries()){
  const t=((clock-i*.35)%CYCLE[mode]+CYCLE[mode])%CYCLE[mode],prev=t-dt,{origin,direction}=r.arm.aim(mode==='grapple'?'grapple':'cannon');
  if(mode==='fire'){
   const k=Math.min(1,t/ENERGY_BALL.chargeSeconds),charging=t<ENERGY_BALL.chargeSeconds;r.arm.setCharge(charging?k:Math.max(0,1-(t-ENERGY_BALL.chargeSeconds)*4));r.fx.setCharge(charging?k:0,origin,direction);
   if(prev<ENERGY_BALL.chargeSeconds&&t>=ENERGY_BALL.chargeSeconds)r.fx.fire(origin,direction);
   r.fx.update(dt,shotHit(WALL_Z));
  }else{
   const fly=.32,hold=1.5,back=.4,anchor=r.anchorPoint||(r.anchorPoint=new T.Vector3());
   if(!r.anchorSet||t<prev){const s=(WALL_Z-origin.z)/Math.min(-.05,direction.z);anchor.copy(origin).addScaledVector(direction,s);r.anchorSet=true;}
   const out=t<fly?t/fly:t<fly+hold?1:t<fly+hold+back?1-(t-fly-hold)/back:0,launched=t<fly+hold+back;
   r.arm.setAnchor(!launched);r.hook.root.visible=launched;r.cable.visible=launched&&out>.01;r.fx.update(dt);
   if(launched){tmp.lerpVectors(origin,anchor,out);r.hook.root.position.copy(tmp);r.hook.root.lookAt(tmp.clone().add(direction));
    const len=origin.distanceTo(tmp);r.cable.position.copy(origin).add(tmp).multiplyScalar(.5);r.cable.quaternion.setFromUnitVectors(up,tmp.clone().sub(origin).normalize());r.cable.scale.set(.0045,Math.max(.001,len),.0045);}
  }
 }
}
// Camera offsets from the cannon muzzle (close views) or fixed framings, turned by the drag angle.
const VIEWS={close:{offset:[-.62,.2,-.5],look:[0,-.04,.12]},module:{offset:[-.42,.36,.3],look:[0,-.03,.14]},wide:{at:[-3.4,1.65,-2.6],look:[.05,1.25,-1.1]},wall:{at:[2.2,1.75,-6.2],look:[-.25,1.5,-8.9]}};
function place(){
 const portrait=section.clientWidth/section.clientHeight<.9,v=VIEWS[view]||VIEWS.close,c=Math.cos(angle),s=Math.sin(angle),k=portrait?1.35:1;
 if(v.offset){const r=rigs[focus]||rigs[0],m=r.arm.cannon.muzzle.getWorldPosition(new T.Vector3()),[x,y,z]=v.offset;camera.position.set(m.x+(x*c+z*s)*k,m.y+y*k,m.z+(z*c-x*s)*k);camera.lookAt(m.x+v.look[0],m.y+v.look[1],m.z+v.look[2]);}
 else{const [lx,ly,lz]=v.look,dx=v.at[0]-lx,dz=v.at[2]-lz;camera.position.set(lx+(dx*c+dz*s)*k,v.at[1],lz+(dz*c-dx*s)*k);camera.lookAt(lx,ly,lz);}
 camera.updateMatrixWorld();
}
function resize(){if(!renderer)return;const w=section.clientWidth,h=section.clientHeight;renderer.setSize(w,h);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));camera.aspect=w/h;camera.updateProjectionMatrix();}
function frame(){if(!ready)return;const now=performance.now(),dt=Math.min(.05,(now-(frame.time??now))/1000);frame.time=now;if(!manual)step(slow?dt/6:dt);place();renderer.render(scene,camera);}
canvas.addEventListener('pointerdown',e=>{drag={id:e.pointerId,x:e.clientX};canvas.setPointerCapture(e.pointerId);});canvas.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;angle-=(e.clientX-drag.x)*.008;drag.x=e.clientX;});for(const ev of['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,()=>drag=null);
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>setMode(b.dataset.mode);
$('close').onclick=()=>{view='close';angle=0;};$('module').onclick=()=>{view='module';angle=0;};$('wide').onclick=()=>{view='wide';angle=0;};$('wall').onclick=()=>{view='wall';angle=0;};$('hero').onclick=()=>{focus=(focus+1)%2;$('hero').textContent=focus?'Bras de LYLU':'Bras de GHJU';};
$('slow').onclick=()=>{slow=!slow;$('slow').setAttribute('aria-pressed',String(slow));};addEventListener('resize',resize);
// Harness: deterministic stills (mode, time, view), used for the review renders.
window.__ARM_PREVIEW={get ready(){return ready;},get rigs(){return rigs;},setMode,setView(v,a=0,f=0){view=v;angle=a;focus=f;},
 async still(time,{steps=Math.round(time/.0125)}={}){manual=true;setMode(mode);for(let i=0;i<steps;i++)step(time/steps);place();if(renderer.renderAsync)await renderer.renderAsync(scene,camera);else renderer.render(scene,camera);},
 snapshot:()=>({ready,mode,backend:renderer&&rendererBackend(renderer),heroes:rigs.map(r=>({hero:r.hero,arm:r.arm.stats(),fx:r.fx.stats()}))}),get renderer(){return renderer;},get scene(){return scene;},get camera(){return camera;}};
void boot();
