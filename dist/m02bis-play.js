import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {GLTFLoader} from './vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from './vendor/addons/libs/meshopt_decoder.module.js';
import {graphicsProfile,createCompatibleRenderer,renderPixelRatio,rendererBackend} from './renderer-policy.js';
import {attachM01bisMaterials} from './m01bis-materials.js';
import {attachWestPatina} from './m01bis-west-weather.js';
import {linesFor,LOGS} from './m02-extension-story.js';
import {START,STAGES,canOccupy,canRead,step,move} from './m02bis-world.js';

const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search);
const hero=query.get('character')==='lylu'?'lylu':'ghju';
const p={...START}, keys=new Set(), stick={x:0,z:0};
const saveKey='pink-wars-edition-2bis-arrivee-1-'+hero;
let stage=0,gate=0,seenIntro=false,ready=false;
try{
 if(query.get('resume')!=='0'){
  const s=JSON.parse(localStorage.getItem(saveKey));
  if(s&&Number.isInteger(s.stage)&&s.stage>=0&&s.stage<STAGES.length&&canOccupy(s.x,s.z,true)&&Number.isFinite(s.yaw)){
   Object.assign(p,{x:s.x,z:s.z,yaw:s.yaw});stage=s.stage;gate=stage?1:0;seenIntro=Boolean(s.seenIntro);
  }
 }
}catch{}
const save=()=>{try{localStorage.setItem(saveKey,JSON.stringify({x:p.x,z:p.z,yaw:p.yaw,stage,seenIntro}));}catch{}};
window.addEventListener('pagehide',()=>{if(ready)save();});
$('precedent').href='./niveau1bis.html?character='+hero;
const action=$('action'),dialog=$('journal');
const text=(tag,content)=>{const a=document.createElement(tag);a.textContent=content;return a;};
const lines=id=>linesFor(id,hero).map(l=>l.speaker.name+' : '+l.text);
function show(title,stamp,entries){
 dialog.replaceChildren(text('h2',title));
 const s=text('p',stamp);s.className='stamp';dialog.append(s);
 for(const entry of entries.filter(Boolean))dialog.append(text('p',entry));
 const b=text('button','Fermer');b.onclick=()=>dialog.close();dialog.append(b);dialog.showModal();
}
function interact(){
 if(!ready||dialog.open)return;
 if(!seenIntro){
  seenIntro=true;show('Arrivée aux Bas-Niveaux','CHAPITRE 02 BIS · LES PROFONDEURS',lines('intro'));save();update();return;
 }
 if(stage>=2&&canRead(p)){
  const l=LOGS['registre-soins']();
  if(stage===2){stage=3;save();}
  show(l.title,l.stamp,[...lines('dispensaire'),...l.lines,l.footer,...lines('registre')]);update();
 }
}
action.onclick=interact;
function update(){
 $('objective').textContent=STAGES[stage];
 action.hidden=seenIntro&&!(stage>=2&&canRead(p));
 action.textContent=seenIntro?'Lire le registre':'Écouter le briefing';
}
function next(){
 const i=step(stage,p);
 if(i!==stage){stage=i;save();}
 update();
}
window.addEventListener('keydown',e=>{
 if(e.code==='KeyE'&&!e.repeat){interact();return;}
 if(/^(Key[WAZSDQ]|Arrow(?:Up|Down|Left|Right)|Shift(?:Left|Right))$/.test(e.code)){keys.add(e.code);e.preventDefault();}
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>keys.clear());
function touch(e){
 const r=$('stick').getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/34,z=(e.clientY-r.top-r.height/2)/34;
 const n=Math.max(1,Math.hypot(x,z));stick.x=x/n;stick.z=z/n;
 $('stick').firstElementChild.style.transform='translate('+stick.x*25+'px,'+stick.z*25+'px)';
}
$('stick').onpointerdown=e=>{$('stick').setPointerCapture(e.pointerId);touch(e);};
$('stick').onpointermove=e=>{if($('stick').hasPointerCapture(e.pointerId))touch(e);};
$('stick').onlostpointercapture=()=>{stick.x=stick.z=0;$('stick').firstElementChild.style.transform='';};
const scene=new T.Scene();scene.background=new T.Color(0x171a20);scene.fog=new T.FogExp2(0x171a20,.019);
scene.add(new T.HemisphereLight(0xe4f0e9,0x535947,1.19));
const fill=new T.DirectionalLight(0xfaf2d8,1.30);fill.position.set(-5,12,8);scene.add(fill);
function point(color,w,d,x,y,z){const obj=new T.PointLight(color,w,d,2);obj.position.set(x,y,z);scene.add(obj);return obj;}
const cab=point(0xfad6a4,36,8,43,2.80,91.36);
const tunnel=point(0xfbc1e6,51,9,38,2.65,92.03);
const hall=point(0xf8e2ce,42,10,20.6,2.69,92.02);
const clinic=point(0xd0f9f1,41,12,20,2.24,85.10);
const camera=new T.PerspectiveCamera(63,1,.065,65);
function lighting(x,z){
 cab.visible=x>34.5&&z>88;
 tunnel.visible=x>25&&z>88;
 hall.visible=x<29&&z>85;
 clinic.visible=x<28&&z<94;
 if(tunnel.visible)tunnel.position.x=x>34.2?37.1:29.3;
}
function cameraFor(){lighting(p.x,p.z);camera.position.set(p.x,1.68,p.z);camera.rotation.set(p.pitch,p.yaw,0,'YXZ');}
async function boot(){
 const environment={userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu,rendererHint:query.get('renderer')};
 const profile=graphicsProfile(environment,query.get('quality')||'low',query.get('renderer')==='webgl');
 const {renderer,canvas}=await createCompatibleRenderer({canvas:$('view'),WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile});
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;
 const {scene:model}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('./assets/m02bis/arrivee-bas-niveaux.glb?v=arrivee-1');
 scene.add(model);const kinematic=[];
 model.traverse(o=>{if(o.name.startsWith('LiftLeaf_'))kinematic.push([o,o.position.y]);});
 if(!kinematic.length)throw Error('Vantail du monte-charge introuvable');
 const materials=attachM01bisMaterials(T,model,{low:profile.artQuality==='low'});attachWestPatina(T,model);
 await Promise.race([materials.ready,new Promise(resolve=>setTimeout(resolve,1500))]);
 function setGate(n){gate=n;for(const [o,y] of kinematic)o.position.y=y+2.68*n;}
 function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(renderPixelRatio(profile,devicePixelRatio,innerWidth,innerHeight));renderer.setSize(innerWidth,innerHeight,false);}
 window.addEventListener('resize',resize);resize();
 let drag=null;
 const rotate=e=>{p.yaw-=e.movementX*.0030;p.pitch=T.MathUtils.clamp(p.pitch-e.movementY*.0027,-1.30,1.30);};
 canvas.onpointerdown=e=>{
  if(e.pointerType==='mouse'&&e.button===0&&document.pointerLockElement!==canvas){
   try{void canvas.requestPointerLock?.()?.catch?.(()=>{});}catch{}
  }
  drag=e.pointerId;canvas.setPointerCapture(e.pointerId);
 };
 canvas.onlostpointercapture=()=>{drag=null;};
 canvas.onpointermove=e=>{if(document.pointerLockElement!==canvas&&drag===e.pointerId)rotate(e);};
 document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&!dialog.open)rotate(e);});
 let time=0,pending=false,failed=false;
 function failFrame(e){failed=true;console.error(e);$('status').textContent='Rendu interrompu. Recharge la page.';}
 function draw(){
  if(pending)return;
  try{
   const r=renderer.renderAsync?renderer.renderAsync(scene,camera):renderer.render(scene,camera);
   if(r?.then){pending=true;r.catch(failFrame).finally(()=>{pending=false;});}
  }catch(e){failFrame(e);}
 }
 const held=(...k)=>Number(k.some(x=>keys.has(x)));
 function frame(now){
  if(failed)return;
  requestAnimationFrame(frame);
  const dt=time?Math.min(.066,Math.max(0,(now-time)/1000)):0;time=now;
  if(gate<1)setGate(Math.min(1,gate+dt*.88));
  if(!dialog.open){
   const x=held('KeyD','ArrowRight')-held('KeyA','KeyQ','ArrowLeft')+stick.x;
   const z=held('KeyS','ArrowDown')-held('KeyW','KeyZ','ArrowUp')+stick.z;
   const speed=(held('ShiftLeft','ShiftRight')?4.3:2.9)*dt/Math.max(1,Math.hypot(x,z));
   if(x||z){move(p,(x*Math.cos(p.yaw)+z*Math.sin(p.yaw))*speed,(z*Math.cos(p.yaw)-x*Math.sin(p.yaw))*speed,gate>.97);next();}
  }
  cameraFor();draw();
 }
 setGate(gate);cameraFor();draw();ready=true;update();
 $('status').textContent=hero.toUpperCase()+' · '+(rendererBackend(renderer)==='webgl'?'WebGL':'WebGPU')+' · '+(navigator.maxTouchPoints?'Joystick et regard tactile':'ZQSD / WASD · E pour interagir');
 if(query.get('debug')==='1')window.__M02_BIS_TEST={
  snapshot:()=>({ready,stage,hero,gate,x:p.x,z:p.z,backend:rendererBackend(renderer),triangles:renderer.info.render.triangles,drawCalls:renderer.info.render.calls}),
  move(x,z){move(p,x-p.x,z-p.z,gate>.97);next();return this.snapshot();},
  capture(eye,target){
   if(!renderer.isWebGLRenderer)throw Error('Capture WebGL seulement');
   lighting(eye[0],eye[2]);camera.position.set(...eye);camera.lookAt(...target);renderer.render(scene,camera);
   return canvas.toDataURL('image/png');
  }
 };
 requestAnimationFrame(frame);
}
boot().catch(error=>{
 $('status').textContent='Impossible de charger l’arrivée. Recharge la page ou essaie le mode compatible.';
 if(query.get('renderer')!=='webgl'){
  query.set('renderer','webgl');const a=text('a',' · Mode WebGL');a.href='?'+query;$('status').append(a);$('status').style.pointerEvents='auto';
 }
 console.error('M02 bis',error);
});
