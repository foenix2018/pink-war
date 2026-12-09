import {attachM01bisMaterials} from './m01bis-materials.js?v=hangar-details-1';
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {GLTFLoader} from './vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from './vendor/addons/libs/meshopt_decoder.module.js';
import {graphicsProfile,createCompatibleRenderer,renderPixelRatio,rendererBackend} from './renderer-policy.js';
import {START,OPENING,SHUTTER_STAGE,canOccupy,moveStation,stepStation} from './m01bis-world.js?v=hangar-details-1';
import {logFor,linesFor} from './m01-extension-story.js';

const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search);
const hero=query.get('character')==='lylu'?'lylu':'ghju';
const key='pink-wars-edition-1bis-reconstruction-1-'+hero;
const player={...START,pitch:0};
let stage=0,pending=false,backend=null,ready=false,renderError=null;
const keys=new Set(),joystick={x:0,z:0,pointer:null};
function restore(){
  if(query.get('resume')==='0')return;
  try{
    const s=JSON.parse(localStorage.getItem(key)||'null');
    if(Number.isInteger(s?.stage)&&s.stage>=0&&s.stage<OPENING.length&&Number.isFinite(s.x)&&Number.isFinite(s.z)&&canOccupy(s.x,s.z,.29,s.stage>=SHUTTER_STAGE)){
      stage=s.stage;player.x=s.x;player.z=s.z;player.yaw=Number.isFinite(s.yaw)?s.yaw:START.yaw;
    }
  }catch{}
}
function save(){try{localStorage.setItem(key,JSON.stringify({stage,x:player.x,z:player.z,yaw:player.yaw}));}catch{}}
function interact(){
  if(!ready||$('journal').open)return false;
  const next=stepStation(stage,player,true);
  if(next===stage)return false;
  const task=OPENING[stage], spoken=task.dialogue?linesFor(task.dialogue,hero):[];
  const log=logFor(task.id,hero)||(spoken.length?{
    title:'LOCAL TECHNIQUE',stamp:'AEGIS 07 · GROUPE ÉLECTROGÈNE',
    lines:spoken.map(line=>line.speaker.name+' : '+line.text)
  }:null);
  if(log){
    const dialog=$('journal');dialog.replaceChildren();
    const title=document.createElement('h2'),stamp=document.createElement('p');
    title.textContent=log.title;stamp.textContent=log.stamp;stamp.className='stamp';dialog.append(title,stamp);
    for(const text of [...log.lines,log.footer].filter(Boolean)){
      const p=document.createElement('p');p.textContent=text;dialog.append(p);
    }
    const close=document.createElement('button');close.type='button';close.textContent='Fermer';close.onclick=()=>dialog.close();dialog.append(close);dialog.showModal();
  }
  stage=next;if(stage===SHUTTER_STAGE)liftStarted=performance.now();save();ui();return true;
}
function ui(){
  const o=OPENING[stage];$('objective').textContent=o.label;
  const action=$('action'),near=!!o.at&&Math.hypot(o.at[0]-player.x,o.at[1]-player.z)<o.radius;
  action.hidden=!near;action.textContent=o.button||'Interagir';
}
$('action').onclick=interact;
window.addEventListener('keydown',e=>{
  if(e.code==='KeyE'&&!e.repeat){interact();return;}
  if(/^(Key[WAZSDQ]|Arrow(?:Up|Down|Left|Right)|Shift(?:Left|Right))$/.test(e.code)){keys.add(e.code);e.preventDefault();}
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>keys.clear());
function touchStick(e){
  const r=$('stick').getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/34,z=(e.clientY-r.top-r.height/2)/34,n=Math.max(1,Math.hypot(x,z));
  joystick.x=x/n;joystick.z=z/n;$('stick').firstElementChild.style.transform='translate('+joystick.x*25+'px,'+joystick.z*25+'px)';
}
$('stick').onpointerdown=e=>{joystick.pointer=e.pointerId;$('stick').setPointerCapture(e.pointerId);touchStick(e);};
$('stick').onpointermove=e=>{if(joystick.pointer===e.pointerId)touchStick(e);};
$('stick').onlostpointercapture=()=>{joystick.pointer=null;joystick.x=joystick.z=0;$('stick').firstElementChild.style.transform='';};
const scene=new T.Scene();scene.background=new T.Color(0x505568);scene.fog=new T.FogExp2(0x464d60,.018);
const camera=new T.PerspectiveCamera(64,1,.065,130);
const hemi=new T.HemisphereLight(0xb2c5e0,0x574b4a,1.06);
const sky=new T.DirectionalLight(0xa6b1db,1.55);sky.position.set(-11,25,11);
const portal=new T.PointLight(0xff9d55,84,11,2);portal.position.set(0,3.01,4.59);
const watch=new T.PointLight(0xffa456,62,11,2);watch.position.set(-8.1,2.89,-11.4);
const lockers=new T.PointLight(0xf94785,52,10,2);lockers.position.set(9.8,2.95,-10.38);
const yard=new T.PointLight(0xff5291,58,18,2);yard.position.set(-10.2,4.39,4.1);
scene.add(hemi,sky,portal,watch,lockers,yard);
// Slats are one instanced draw; the physical barrier follows its clear height.
const shutter=new T.InstancedMesh(new T.BoxGeometry(5.72,.23,.105),new T.MeshStandardMaterial({color:0x515356,roughness:.45,metalness:.48}),23);
const matrix=new T.Matrix4();
for(let i=0;i<23;i++)shutter.setMatrixAt(i,matrix.makeTranslation(0,.122+i*.235,0));
shutter.position.set(2.15,0,-37.15);scene.add(shutter);
let lift=0,liftStarted=0;
const workshopMeshes=[];
const workLight=new T.PointLight(0xf3e7d8,148,20,2);workLight.position.set(-5.6,4.7,-22);
const bayLight=new T.PointLight(0xff3686,155,22,2);bayLight.position.set(4.5,4.35,-34.9);
const fillLight=new T.PointLight(0xd0e5ff,115,19,2);fillLight.position.set(.9,5.63,-25.5);
const engineLamp=new T.Mesh(new T.BoxGeometry(.091,.061,.03),
 new T.MeshStandardMaterial({color:0x71a883,emissive:0x72ffa3,emissiveIntensity:2.4}));
engineLamp.position.set(-4.54,1.61,-22.274);engineLamp.visible=false;
scene.add(workLight,bayLight,fillLight,engineLamp);
// Offline-style reflection accents: one small atlas and one draw instead of a
// second scene render. Broken by puddle ripples and limited to the hangar.
const floorAtlas=document.createElement('canvas');floorAtlas.width=256;floorAtlas.height=256;
const fg=floorAtlas.getContext('2d');let seed=731;
function sparkle(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
for(const [x,z,rgb,wide,long] of [[4.5,-35.1,'255,52,122',9,66],[-10.8,-21.5,'255,45,127',6,49],[-3.4,-25.1,'206,221,255',5,33],[.9,-28,'198,218,255',4,28]]){
 const u=(x+12.6)*256/25.2,v=(-z-13.35)*256/23.25;
 for(let j=0;j<long;j++){
  const t=j/long,y=256-v+j,span=(wide*.3+wide*t)*(.44+sparkle()*.56),dx=(sparkle()-.5)*span;
  const g=fg.createLinearGradient(u+dx-span,y,u+dx+span,y);
  g.addColorStop(0,'rgba('+rgb+',0)');g.addColorStop(.54,'rgba('+rgb+','+((1-t)*(.1+sparkle()*.32))+')');g.addColorStop(1,'rgba('+rgb+',0)');
  fg.fillStyle=g;fg.fillRect(u+dx-span,y,2*span,1+sparkle()*.9);
 }
}
const floorTexture=new T.CanvasTexture(floorAtlas);floorTexture.colorSpace=T.SRGBColorSpace;
const floorSheen=new T.Mesh(new T.PlaneGeometry(25.2,23.25),new T.MeshBasicMaterial({
 map:floorTexture,transparent:true,opacity:.68,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-1
}));
floorSheen.rotation.x=-Math.PI*.5;floorSheen.position.set(0,.006,-24.975);scene.add(floorSheen);
function sectorLighting(z,x){
 const bay=z<-13.2;
 workLight.visible=bay;bayLight.visible=bay;fillLight.visible=bay;
 portal.visible=!bay;watch.visible=!bay;lockers.visible=!bay;yard.visible=!bay;
 workLight.intensity=stage>=5?190:148;
 engineLamp.visible=bay&&stage>=5;
 const visible=z<-13||(z<-8&&Math.abs(x)<3.2);
 shutter.visible=visible;floorSheen.visible=bay;
 for(const mesh of workshopMeshes)mesh.visible=visible;
}
function setLift(amount){lift=amount;shutter.position.y=lift;shutter.count=Math.min(23,Math.max(0,Math.floor((5.48-lift)/.235)));}
const clearShutter=()=>lift>=2.20;
async function boot(){
 restore();
 if(stage>=SHUTTER_STAGE)setLift(5.48);
 const environment={userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu,rendererHint:query.get('renderer')};
 const profile=graphicsProfile(environment,query.get('quality')||'low',query.get('renderer')==='webgl');
 const {renderer,canvas}=await createCompatibleRenderer({canvas:$('view'),WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile});
 backend=rendererBackend(renderer);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.03;renderer.shadowMap.enabled=false;
 const glb=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('./assets/m01bis/aegis07-initial.glb?v=hangar-details-1');
 const model=glb.scene;model.name='AEGIS 07 / scène Blender reconstruite';
 const surfaced=attachM01bisMaterials(T,model,{low:profile.artQuality==='low'});
 // A slow image must not hold the first playable frame indefinitely.
 await Promise.race([surfaced.ready,new Promise(resolve=>setTimeout(resolve,2000))]);
 model.updateMatrixWorld(true);
 const bounds=new T.Box3();
 model.traverse(o=>{if(o.isMesh&&bounds.setFromObject(o).max.z<-12.80)workshopMeshes.push(o);});
 scene.add(model);
 let drag=null;
 canvas.oncontextmenu=e=>e.preventDefault();
 canvas.onpointerdown=e=>{
   if(e.target!==canvas)return;
   if(e.pointerType==='mouse'&&e.button===0&&document.pointerLockElement!==canvas){
     try{void canvas.requestPointerLock?.()?.catch?.(()=>{});}catch{}
   }
   drag=e.pointerId;canvas.setPointerCapture(e.pointerId);
 };
 canvas.onlostpointercapture=()=>{drag=null;};
 const rotate=e=>{player.yaw-=e.movementX*.0030;player.pitch=T.MathUtils.clamp(player.pitch-e.movementY*.0027,-1.35,1.35);};
 canvas.onpointermove=e=>{if(document.pointerLockElement!==canvas&&drag===e.pointerId)rotate(e);};
 document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&!$('journal').open)rotate(e);});
 function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(renderPixelRatio(profile,devicePixelRatio,innerWidth,innerHeight));renderer.setSize(innerWidth,innerHeight,false);}
 window.addEventListener('resize',resize);resize();
 function applyCamera(){sectorLighting(player.z,player.x);camera.position.set(player.x,1.68,player.z);camera.rotation.set(player.pitch,player.yaw,0,'YXZ');}
 function draw(){
   if(pending)return;
   const r=renderer.renderAsync?renderer.renderAsync(scene,camera):renderer.render(scene,camera);
   if(r?.then){pending=true;r.catch(fail).finally(()=>{pending=false;});}
 }
 applyCamera();if(renderer.renderAsync)await renderer.renderAsync(scene,camera);else renderer.render(scene,camera);
 ready=true;ui();$('status').textContent=`${hero.toUpperCase()} · ${backend==='webgl'?'WebGL':'WebGPU'} · ${navigator.maxTouchPoints>0?'Joystick et regard tactile':'ZQSD / WASD · E pour interagir'}`;
 const held=(...codes)=>Number(codes.some(c=>keys.has(c)));
 let time=0;
 function frame(now){
   if(renderError)return;
   requestAnimationFrame(frame);
   const dt=T.MathUtils.clamp((now-time)/1000,0,.045);time=now;
   if(stage>=SHUTTER_STAGE&&lift<5.48)setLift(Math.min(5.48,Math.max(0,now-liftStarted)*.0027));
   if(!$('journal').open){
     const x=held('KeyD','ArrowRight')-held('KeyA','KeyQ','ArrowLeft')+joystick.x,z=held('KeyS','ArrowDown')-held('KeyW','KeyZ','ArrowUp')+joystick.z;
     const speed=held('ShiftLeft','ShiftRight')?4.6:2.9,n=Math.max(1,Math.hypot(x,z));
     if(x||z)moveStation(player,(x*Math.cos(player.yaw)+z*Math.sin(player.yaw))*speed*dt/n,(z*Math.cos(player.yaw)-x*Math.sin(player.yaw))*speed*dt/n,clearShutter());
     let next=stepStation(stage,player);
     if(next!==stage){stage=next;save();}
     ui();
   }
   applyCamera();draw();
 }
 if(query.has('debug'))window.__M01_BIS_TEST={
  snapshot:()=>({ready,backend,stage,hero,lift,x:player.x,z:player.z,triangles:renderer.info.render.triangles||0,objects:model.children.length,materials:surfaced.stats()}),
  move(x,z){moveStation(player,x,z,clearShutter());const next=stepStation(stage,player);if(next!==stage){stage=next;save();}ui();return [player.x,player.z];},
  interact, capture(eye,target){
   if(!renderer.isWebGLRenderer)throw Error('capture WebGL');
   sectorLighting(eye[2],eye[0]);camera.position.set(...eye);camera.lookAt(...target);renderer.render(scene,camera);return canvas.toDataURL('image/png');
  }
 };
 requestAnimationFrame(frame);
}
function fail(error){
 if(renderError)return;
 renderError=error;ready=false;$('objective').textContent='La station n’a pas pu être chargée.';
 $('status').textContent='Recharge la page ou essaie le mode compatible.';
 if(query.get('renderer')!=='webgl'){
   query.set('renderer','webgl');const a=document.createElement('a');a.href=location.pathname+'?'+query;a.textContent=' MODE WEBGL';$('status').style.pointerEvents='auto';$('status').append(a);
 }
 console.error('M01 bis / chargement',error);
}
boot().catch(fail);
