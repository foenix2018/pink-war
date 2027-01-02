import {installPWColorGrade} from './pw-color-grade.js';
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {makeOrdreDefenses} from './ordre-defense-models.js?v=4';
const $=id=>document.getElementById(id);
let canvas=$('stage'),renderer,backend='webgpu',last=0,held=false,intrusion=false,focus='all',orbit=.30,elevation=.25,targetOrbit=.30;
try{
 if(!navigator.gpu)throw Error('WebGPU non disponible');
 renderer=new T.WebGPURenderer({canvas,antialias:true});await renderer.init();
 if(!renderer.backend.isWebGPUBackend){backend='webgl2';}
}catch(e){
 backend='webgl2';const replacement=canvas.cloneNode();canvas.replaceWith(replacement);canvas=replacement;
 renderer=new WebGLRenderer({canvas,antialias:true});
}
renderer.toneMapping=T.ACESFilmicToneMapping;
installPWColorGrade(renderer,{three:T});renderer.toneMappingExposure=1.17;
const scene=new T.Scene();scene.background=new T.Color(0x111d2b);scene.fog=new T.FogExp2(0x111d2b,.049);
const camera=new T.PerspectiveCamera(42,1,.05,30);
const rig=makeOrdreDefenses(T);scene.add(rig.root);
const lit=(color,intensity,xyz)=>{const a=new T.DirectionalLight(color,intensity);a.position.set(...xyz);scene.add(a);};
scene.add(new T.HemisphereLight(0xc3deef,0x504556,1.36));lit(0xffeddb,3.7,[2,6,6]);lit(0x77b8f2,3.5,[-4,3,-4]);lit(0xe773a9,.76,[3,2,-2]);
const box=(mat,dim,pos)=>{const m=new T.Mesh(new T.BoxGeometry(...dim),mat);m.position.set(...pos);scene.add(m);return m;};
const floor=new T.MeshStandardMaterial({color:0x182b3c,roughness:.79,metalness:.27}),bright=new T.MeshBasicMaterial({color:0x5e88a3});
box(floor,[36,.12,26],[0,-.17,0]);
for(const [x,name] of [[-1.83,'BASTION  //  04'],[0,'VIGIE  //  12'],[1.83,'VIGIE  //  21']]){
 box(new T.MeshStandardMaterial({color:0x3f5069,roughness:.63,metalness:.49}),[1.72,.18,2.03],[x,-.096,0]);
 for(const s of [-1,1])box(bright,[1.65,.005,.021],[x,-.003,s*.91]);
 const c=document.createElement('canvas');c.width=512;c.height=100;const ct=c.getContext('2d');ct.fillStyle='#192e43';ct.fillRect(0,0,512,100);ct.fillStyle='#b9def1';ct.font='bold 48px monospace';ct.textAlign='center';ct.fillText(name,256,66);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const label=new T.Mesh(new T.PlaneGeometry(1.47,.28),new T.MeshBasicMaterial({map:tex}));label.rotation.x=-Math.PI*.5;label.position.set(x,.001,.72);scene.add(label);
}
const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128;
const sc=shadowCanvas.getContext('2d');const dark=sc.createRadialGradient(64,64,7,64,64,63);
dark.addColorStop(0,'rgba(3,8,15,.70)');dark.addColorStop(.51,'rgba(3,8,15,.48)');dark.addColorStop(1,'rgba(3,8,15,0)');sc.fillStyle=dark;sc.fillRect(0,0,128,128);
const shadowTex=new T.CanvasTexture(shadowCanvas);
for(const p of rig.props){
 const shadow=new T.Mesh(new T.PlaneGeometry(p.id==='turret'?1.75:1.04,p.id==='turret'?1.5:1.05),new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));
 shadow.rotation.x=-Math.PI*.5;shadow.position.set(p.root.position.x,.002,.025);scene.add(shadow);
}
for(const button of document.querySelectorAll('[data-focus]'))button.onclick=()=>choose(button.dataset.focus);
function choose(id){
 focus=id;
 for(const b of document.querySelectorAll('[data-focus]'))b.setAttribute('aria-pressed',String(b.dataset.focus===focus));
}
choose('all');
function resized(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(1.6,devicePixelRatio));renderer.setSize(w,h,false);}
const place=()=>{
 const one=rig.props.find(p=>p.id===focus),cx=one?.root.position.x??0,cy=one?(focus==='turret'?.78:.87):.91;
 const r=one?Math.max(3,2.20/camera.aspect):Math.max(7.25,7.15/camera.aspect);
 camera.position.set(cx+Math.sin(orbit)*r,cy+.25+elevation*r,Math.cos(orbit)*r);
 camera.lookAt(cx,cy,0);camera.updateMatrixWorld();
};
const status=()=>{const state=rig.snapshot();for(const id of ['turret','camera','dome']){$(id+'-hp').textContent=state[id].active?`${state[id].health}/${state[id].maximum} · actif`:'Hors service';document.querySelector(`[data-hit="${id}"]`).disabled=!state[id].active;}};
const now=()=>performance.now()/1000;
const hit=id=>{if(rig.hit(id,now()))status();};
for(const b of document.querySelectorAll('[data-hit]'))b.onclick=()=>hit(b.dataset.hit);
const probe=new T.Mesh(new T.IcosahedronGeometry(.17,0),new T.MeshBasicMaterial({color:0xfbc085}));
probe.position.set(0,.39,1.58);scene.add(probe);
const footprint=new T.Mesh(new T.RingGeometry(.24,.26,28),new T.MeshBasicMaterial({color:0xff784d,side:T.DoubleSide}));
footprint.rotation.x=-Math.PI*.5;footprint.position.set(0,.002,1.58);scene.add(footprint);
const ping=new T.Mesh(new T.TorusGeometry(.24,.012,6,24),new T.MeshBasicMaterial({color:0xff687c}));
scene.add(ping);
function toggle(on){intrusion=on;if(!on)status();$('intrusion').setAttribute('aria-pressed',String(on));$('intrusion').textContent=on?'Arrêter l’intrusion':'Tester une intrusion';}
$('intrusion').onclick=()=>toggle(!intrusion);
$('reset').onclick=()=>{rig.reset();toggle(false);status();};
function animateTraining(t){
 const s=rig.snapshot(),armed=intrusion&&(s.camera.active||s.dome.active)&&s.turret.active;
 probe.visible=footprint.visible=intrusion;
 probe.position.y=.39+Math.cos(t*3)*.10;probe.rotation.y=t;
 ping.visible=armed;
 if(armed){const u=t*1.35%1;ping.position.set(-1.83*(1-u),.9-.53*u,.52+1.06*u);ping.rotation.y=-.83;ping.scale.setScalar(.78+u*.36);}
 if(intrusion){for(const id of ['camera','dome'])$(id+'-hp').textContent=s[id].active?'Intrusion détectée':'Hors service';$('turret-hp').textContent=!s.turret.active?'Hors service':armed?'Impulsion active':'En veille';}
}
const ray=new T.Raycaster(),uv=new T.Vector2();
let pointer=null;
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);pointer={id:e.pointerId,x:e.clientX,y:e.clientY,a:targetOrbit,el:elevation,moved:false};});
canvas.addEventListener('pointermove',e=>{if(pointer?.id!==e.pointerId)return;const x=e.clientX-pointer.x,y=e.clientY-pointer.y;if(Math.hypot(x,y)>6)pointer.moved=true;if(pointer.moved){targetOrbit=pointer.a-x*.008;elevation=T.MathUtils.clamp(pointer.el+y*.005,.10,.55);}});
canvas.addEventListener('pointercancel',()=>pointer=null);
canvas.addEventListener('pointerup',e=>{if(pointer?.id!==e.pointerId)return;const moved=pointer.moved;pointer=null;if(moved)return;const r=canvas.getBoundingClientRect();uv.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);ray.setFromCamera(uv,camera);const intersections=ray.intersectObjects(rig.props.map(p=>p.root));const obj=intersections[0]?.object;for(let p=obj;p;p=p.parent){const found=rig.props.find(x=>x.root===p);if(found){hit(found.id);break;}}});
addEventListener('resize',resized);resized();status();$('status').textContent=backend==='webgpu'?'WebGPU':'WebGL 2 · repli';
renderer.setAnimationLoop(()=>{if(held)return;last=now();orbit+=(targetOrbit-orbit)*.13;rig.update(last);animateTraining(last);place();renderer.render(scene,camera);});
if(new URLSearchParams(location.search).has('debug'))window.__ORDRE_LAB={backend,snapshot:rig.snapshot,pose(t,a=.30,id='all'){held=true;choose(id);orbit=a;rig.update(t);animateTraining(t);place();renderer.render(scene,camera);},breakAll(t){for(const p of rig.props)for(let i=0;i<p.max;i++)rig.hit(p.id,t);status();},get model(){return rig;}};
