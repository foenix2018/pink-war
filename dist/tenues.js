import {astraPicker} from './astra-picker.js';
import {astraFinish} from './astra-colors.js';
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {graphicsProfile,createCompatibleRenderer,renderPixelRatio,rendererBackend} from './renderer-policy.js';
import {installPinkWarsSoldier} from './level2-player.js';
import {poseUnarmedForInspection} from './hero-posing.js';
import {createGlove} from './hands.js';
import {ARMOR_STAGES} from './armor-progression.js';
const $=id=>document.getElementById(id),section=document.querySelector('section'),canvas=document.querySelector('canvas'),params=new URLSearchParams(location.search),rigs=[];
let scene,renderer,camera,stage=1,angle=Math.PI,drag=null,focus=0,ready=false;
for(const hero of ['ghju','lylu']){
 $('finishes').append(astraPicker(hero,{showName:true}).group);
}
for(const s of ARMOR_STAGES){const b=document.createElement('button');b.textContent=s.level+' · '+s.name;b.dataset.stage=s.level;b.onclick=()=>select(s.level);document.querySelector('nav').append(b);}
function select(n){
 stage=n;
 $('finishes').hidden=n!==7;
 const s=ARMOR_STAGES[n-1];
 for(const {model,gloves} of rigs){
  model.root.position.y=0;
  model.setLevel(n);
  poseUnarmedForInspection(model,gloves);
  if(n<5)continue;
  const boots=model.shadowUnit.airBoots;
  boots.ready.then(()=>{
   if(stage!==n||!boots.visible)return;
   model.root.updateWorldMatrix(true,true);
   const podiumTop=-.035+.055/2;
   model.root.position.y+=podiumTop-boots.soleHeight();
  });
 }
 for(const b of document.querySelectorAll('[data-stage]'))b.setAttribute('aria-pressed',String(Number(b.dataset.stage)===n));
 $('title').textContent='STADE '+n+' / '+ARMOR_STAGES.length+' — '+s.name.toUpperCase();
 $('description').textContent=s.description;
 $('unlock').textContent=n===7?'Après Ultimate Carbon · assemblage gratuit à l’atelier · bouclier 240 · réduction des dégâts de santé 60 %':n===1?'Tenue de départ · aucune nanoparticule requise':'Plan à récupérer au niveau '+s.chapter+' · fabrication à l’atelier : '+s.cost.toLocaleString('fr-FR')+' NP · bouclier '+s.shield+' · résistance santé +'+Math.round((1-s.resistance)*100)+' %';
}
async function boot(){try{
 const graphics=graphicsProfile({userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu,rendererHint:params.get('renderer')},'balanced'),made=await createCompatibleRenderer({canvas,WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile:graphics});renderer=made.renderer;scene=new T.Scene();
 // Un fond gradué conserve le contour des coques noires dans l’intervalle entre les deux personnages.
 const studio=document.createElement('canvas');studio.width=studio.height=512;
 const bg=studio.getContext('2d'),gradient=bg.createRadialGradient(256,210,0,256,210,360);
 gradient.addColorStop(0,'#2c3645');gradient.addColorStop(.7,'#131d2b');gradient.addColorStop(1,'#0b121e');
 bg.fillStyle=gradient;bg.fillRect(0,0,512,512);
 scene.background=new T.CanvasTexture(studio);scene.background.colorSpace=T.SRGBColorSpace;
 scene.add(new T.HemisphereLight(0xfffaf5,0xc0c7d7,.83));
 for(const [x,y,z,tint,power]of [[-3,6,3,0xffeee0,3.8],[4,6,-3,0xfff5ef,3.45],[-4,1,-1,0xdee8ff,.82]]){
  const light=new T.DirectionalLight(tint,power);light.position.set(x,y,z);scene.add(light);
 }
 // Les réflecteurs verticaux rendent la finition brillante lisible même de face.
 const env=document.createElement('canvas');env.width=512;env.height=256;
 const c=env.getContext('2d');c.fillStyle='#100f12';c.fillRect(0,0,512,256);
 for(const [x,y,w,h,tint]of [[0,0,512,56,'#888288'],[38,63,28,63,'#fff'],[238,68,19,39,'#fff'],[298,50,85,47,'#c7c1bc'],[100,70,50,25,'#eeeeff'],[421,75,44,49,'#fff'],[0,198,512,55,'#383435']]){
  c.fillStyle=tint;c.fillRect(x,y,w,h);
 }
 const texture=new T.CanvasTexture(env);texture.colorSpace=T.SRGBColorSpace;
 texture.mapping=T.EquirectangularReflectionMapping;scene.environment=texture;
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
 camera=new T.PerspectiveCamera(37,1,.05,80);
 for(const[hero,x]of[['ghju',.64],['lylu',-.64]]){const r=await installPinkWarsSoldier(T,scene,hero);await Promise.all([r.model.shadowUnit.gear.ready,r.model.shadowUnit.suit.ready,r.model.shadowUnit.outfits.ready]);r.model.root.visible=true;r.model.root.position.x=x;r.gloves=[createGlove(r.kit.gloves,{mirror:true,sleeve:false,arm:false}),createGlove(r.kit.gloves,{sleeve:false,arm:false})];r.model.root.add(...r.gloves);rigs.push(r);const disk=new T.Mesh(new T.CylinderGeometry(.51,.55,.055,48),new T.MeshStandardMaterial({color:0x263343,roughness:.4,metalness:.6}));disk.position.set(x,-.035,0);scene.add(disk);const ring=new T.Mesh(new T.TorusGeometry(.51,.008,6,64),new T.MeshBasicMaterial({color:hero==='ghju'?0xff148b:0x51b5ff}));ring.rotation.x=-Math.PI/2;ring.position.set(x,-.004,0);scene.add(ring);}
 const selected=ARMOR_STAGES.find(s=>s.id===params.get('tenue')||String(s.level)===params.get('tenue'))?.level??1;
 select(selected);
 if(selected===7)await Promise.all(rigs.flatMap(r=>[r.model.shadowUnit.astra.ready,r.model.shadowUnit.airBoots.ready]));
 ready=true;$('status').hidden=true;resize();new ResizeObserver(resize).observe(section);renderer.setAnimationLoop(frame);
 }catch(e){$('status').hidden=false;$('status').textContent=e.message;console.error(e);}}
function resize(){if(!renderer)return;const w=section.clientWidth,h=section.clientHeight;renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
function frame(){if(!ready)return;const now=performance.now(),dt=Math.min(.1,(now-(frame.time??now))/1000);frame.time=now;for(const r of rigs)r.model.shadowUnit.helmet?.update(dt);const fx=focus===1?.64:focus===2?-.64:0,distance=Math.max(3.6,(focus?1.86:3.85)/camera.aspect);camera.position.set(fx+Math.sin(angle)*distance,1.13,Math.cos(angle)*distance);camera.lookAt(fx,.9,0);camera.updateMatrixWorld();const w=section.clientWidth,h=section.clientHeight;for(const[i,r]of rigs.entries()){const v=new T.Vector3(r.model.root.position.x,-.08,0).project(camera),label=document.querySelectorAll('.names span')[i];label.style.position='absolute';label.style.left=(v.x*.5+.5)*w+'px';label.style.top=Math.min(h-24,(.5-v.y*.5)*h+12)+'px';label.style.transform='translateX(-50%)';label.hidden=Math.abs(v.x)>1.1;}renderer.render(scene,camera);}
canvas.addEventListener('pointerdown',e=>{drag={id:e.pointerId,x:e.clientX};canvas.setPointerCapture(e.pointerId);});canvas.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;angle-=(e.clientX-drag.x)*.008;drag.x=e.clientX;});for(const ev of['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,()=>drag=null);
$('front').onclick=()=>angle=Math.PI;$('back').onclick=()=>angle=0;$('hero').onclick=()=>focus=(focus+1)%3;addEventListener('resize',resize);
window.__PINK_OUTFITS={select,snapshot:()=>({ready,stage,backend:renderer&&rendererBackend(renderer),heroes:rigs.map(r=>({id:r.character.id,finish:stage===7?astraFinish(r.character.id):null,...r.model.shadowUnit.outfits.snapshot()}))}),get renderer(){return renderer;},get scene(){return scene;},get camera(){return camera;}};void boot();
