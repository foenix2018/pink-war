import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {GLTFLoader} from './vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from './vendor/addons/libs/meshopt_decoder.module.js';
import {graphicsProfile,createCompatibleRenderer,renderPixelRatio,rendererBackend} from './renderer-policy.js';
import {START,OPENING,canOccupy,moveStation,stepStation} from './m01bis-world.js';
import {logFor} from './m01-extension-story.js';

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
    if(Number.isInteger(s?.stage)&&s.stage>=0&&s.stage<OPENING.length&&Number.isFinite(s.x)&&Number.isFinite(s.z)&&canOccupy(s.x,s.z)){
      stage=s.stage;player.x=s.x;player.z=s.z;player.yaw=Number.isFinite(s.yaw)?s.yaw:START.yaw;
    }
  }catch{}
}
function save(){try{localStorage.setItem(key,JSON.stringify({stage,x:player.x,z:player.z,yaw:player.yaw}));}catch{}}
function interact(){
  if(!ready||$('journal').open)return false;
  const next=stepStation(stage,player,true);
  if(next===stage)return false;
  const log=logFor(OPENING[stage].id,hero);
  if(log){
    const dialog=$('journal');dialog.replaceChildren();
    const title=document.createElement('h2'),stamp=document.createElement('p');
    title.textContent=log.title;stamp.textContent=log.stamp;stamp.className='stamp';dialog.append(title,stamp);
    for(const text of [...log.lines,log.footer].filter(Boolean)){
      const p=document.createElement('p');p.textContent=text;dialog.append(p);
    }
    const close=document.createElement('button');close.type='button';close.textContent='Fermer';close.onclick=()=>dialog.close();dialog.append(close);dialog.showModal();
  }
  stage=next;save();ui();return true;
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
const scene=new T.Scene();scene.background=new T.Color(0x282e42);scene.fog=new T.FogExp2(0x3e4659,.022);
const camera=new T.PerspectiveCamera(64,1,.065,130);
const hemi=new T.HemisphereLight(0xb2c5e0,0x574b4a,1.06);
const sky=new T.DirectionalLight(0xa6b1db,1.55);sky.position.set(-11,25,11);
const portal=new T.PointLight(0xff9d55,84,11,2);portal.position.set(0,3.01,4.59);
const watch=new T.PointLight(0xffa456,62,11,2);watch.position.set(-8.1,2.89,-11.4);
const lockers=new T.PointLight(0xf94785,52,10,2);lockers.position.set(9.8,2.95,-10.38);
scene.add(hemi,sky,portal,watch,lockers);
function grain(res,tone,frequency){
  const c=document.createElement('canvas');c.width=c.height=res;const g=c.getContext('2d');
  g.fillStyle=tone;g.fillRect(0,0,res,res);
  let seed=1807;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<frequency;i++){
    const n=r(),gray=Math.floor(72+r()*151);g.fillStyle='rgba('+gray+','+gray+','+gray+','+(.10+n*.25)+')';
    g.fillRect(r()*res,r()*res,.7+r()*3.5,.7+r()*3.5);
  }
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=2;return t;
}
async function boot(){
 restore();
 const environment={userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu,rendererHint:query.get('renderer')};
 const profile=graphicsProfile(environment,query.get('quality')||'low',query.get('renderer')==='webgl');
 const {renderer,canvas}=await createCompatibleRenderer({canvas:$('view'),WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile});
 backend=rendererBackend(renderer);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.03;renderer.shadowMap.enabled=false;
 const glb=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('./assets/m01bis/aegis07-initial.glb?v=rebuild-1');
 const model=glb.scene;model.name='AEGIS 07 / scène Blender reconstruite';
 const grit=grain(256,'#c7c9c7',4100),paving=grain(256,'#abb0b5',2700);
 model.traverse(o=>{
   if(o.isMesh){const list=Array.isArray(o.material)?o.material:[o.material];
    for(const m of list) {
      if(/Asphalte|Béton humide/.test(m.name))m.map=paving;
      else if(/Béton gris|Acier peint|Brique/.test(m.name))m.map=grit;
    }
   }
 });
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
 function applyCamera(){camera.position.set(player.x,1.68,player.z);camera.rotation.set(player.pitch,player.yaw,0,'YXZ');}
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
   if(!$('journal').open){
     const x=held('KeyD','ArrowRight')-held('KeyA','KeyQ','ArrowLeft')+joystick.x,z=held('KeyS','ArrowDown')-held('KeyW','KeyZ','ArrowUp')+joystick.z;
     const speed=held('ShiftLeft','ShiftRight')?4.6:2.9,n=Math.max(1,Math.hypot(x,z));
     if(x||z)moveStation(player,(x*Math.cos(player.yaw)+z*Math.sin(player.yaw))*speed*dt/n,(z*Math.cos(player.yaw)-x*Math.sin(player.yaw))*speed*dt/n);
     let next=stepStation(stage,player);
     if(next!==stage){stage=next;save();}
     ui();
   }
   applyCamera();draw();
 }
 if(query.has('debug'))window.__M01_BIS_TEST={
  snapshot:()=>({ready,backend,stage,hero,x:player.x,z:player.z,triangles:renderer.info.render.triangles||0,objects:model.children.length}),
  move(x,z){moveStation(player,x,z);stage=stepStation(stage,player);ui();return [player.x,player.z];},
  interact, capture(eye,target){
   if(!renderer.isWebGLRenderer)throw Error('capture WebGL');
   camera.position.set(...eye);camera.lookAt(...target);renderer.render(scene,camera);return canvas.toDataURL('image/png');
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
