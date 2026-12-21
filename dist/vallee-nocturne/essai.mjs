import * as T from 'three';
import {GLTFLoader} from './vendor/examples/jsm/loaders/GLTFLoader.js';
import {enter,step} from './trajet.mjs';
import {mountValleyScan} from './visual-scan.mjs';
import {createRun,resetRun,tickRun} from './survie.mjs';
import {loadDecor} from './decor.mjs?v=1';
import {refugeURL,saveValleyArrival} from '../n20-vallee-route.mjs?v=2';
import {installValleyBuilding} from './facade.mjs?v=1';
import {attachValleyHud} from './hud.mjs?v=1';
import {createPinkWarsTouch} from '../level2-input.js';
import {TOUCH_LOOK_YAW,TOUCH_LOOK_PITCH,TOUCH_LOOK_HOLD} from '../touch-orbit.js?v=rotation-continue-1';
const $=s=>document.querySelector(s),canvas=$('#jeu'),status=$('#status'),danger=$('#danger');
let finishedTrip=null;
const selectedHero=new URLSearchParams(location.search).get('character')==='lylu'?'lylu':'ghju';
const openRefuge=()=>{if(finishedTrip)saveValleyArrival(selectedHero,finishedTrip);location.replace(refugeURL(location.href));};
$('#continue').onclick=openRefuge;
let active={},request=false,yaw=0,pitch=.065,drag=null;
const mapped={shift:'sprint',z:'up',w:'up',arrowup:'up',s:'down',arrowdown:'down',q:'left',a:'left',arrowleft:'left',d:'right',arrowright:'right'};
addEventListener('keydown',e=>{if(e.target instanceof HTMLButtonElement&&['Enter',' '].includes(e.key))return;
 const key=e.key.toLowerCase();if(mapped[key]){active[mapped[key]]=true;e.preventDefault();}
 if((key==='e'||key==='f')&&!e.repeat)request=true;});
addEventListener('keyup',e=>{const key=e.key.toLowerCase();if(mapped[key])active[mapped[key]]=false;});
addEventListener('blur',()=>{active={};request=false;drag=null;});
canvas.onpointerdown=e=>{if(e.pointerType!=='mouse')return;drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(!drag||e.pointerType!=='mouse')return;yaw-=(e.clientX-drag[0])*.0034;pitch=T.MathUtils.clamp(pitch-(e.clientY-drag[1])*.0032,-1.23,1.22);drag=[e.clientX,e.clientY]};
canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
let touch,hud;
try{
 touch=createPinkWarsTouch(canvas,{canStartLook:()=>!hud?.isOpen&&$('#finish').hidden});
 hud=attachValleyHud({characterId:selectedHero,onUse:()=>{request=true;}});
 hud.prompt('CHAPITRE 20 · Vallée nocturne','Rejoindre l’échelle de service');
 const R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
 R.setPixelRatio(Math.min(1.5,devicePixelRatio));R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.30;
 const S=new T.Scene();S.background=new T.Color(0x1b2c47);S.fog=new T.FogExp2(0x1b2c47,.0056);
 const camera=new T.PerspectiveCamera(67,1,.08,580);
 const hemi=new T.HemisphereLight(0x94bfff,0x535371,2.1);S.add(hemi);
 const moon=new T.DirectionalLight(0xa6c8ff,2.17);moon.position.set(-80,55,87);S.add(moon);
 const lamp=new T.PointLight(0xff9f64,245,21,2.0);lamp.position.set(-140,14.4,147.2);S.add(lamp);
 const [cfg,gl]=await Promise.all([fetch('./parcours.json').then(r=>{if(!r.ok)throw Error('données du parcours manquantes');return r.json()}),loadDecor(new GLTFLoader())]);
 S.add(gl.scene);const scan=mountValleyScan(S,gl.scene,cfg);
 void installValleyBuilding(S,gl.scene,new GLTFLoader(),[0,1].map(i=>new URL('./decor/facade-'+i+'.bin',import.meta.url))).catch(e=>console.warn('Façade complète indisponible',e));
 let time=0;
 const floor=new T.Mesh(new T.BoxGeometry(6.36,.5,9),new T.MeshStandardMaterial({color:0x394554,roughness:.72}));
 floor.position.set(-140,11.741,139.15);S.add(floor);
 let terrain=gl.scene.getObjectByName('Terrain_sol');
 const ray=new T.Raycaster();ray.far=4;
 const v=new T.Vector3(),down=new T.Vector3(0,-1,0);
 const bsum=terrain?new T.Box3().setFromObject(terrain):null;
 if(bsum&&bsum.max.z<320)terrain=null;
 function ground(x,z,h){if(!terrain)return h;v.set(x,h+1.6,z);ray.set(v,down);const r=ray.intersectObject(terrain,true)[0];return r?r.point.y:h;}
 const run=createRun(),shots=[];
 const shotGeo=new T.CylinderGeometry(.065,.14,1,7,1,true),shotCore=new T.MeshBasicMaterial({color:0xff6ba5,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false}),up=new T.Vector3(0,1,0),tip=new T.Vector3(),vec=new T.Vector3();
 for(let i=0;i<8;i++){const m=new T.Mesh(shotGeo,shotCore);m.visible=false;S.add(m);shots.push(m);}
 let p=enter(cfg),last=performance.now(),w=0,h=0,noteUntil=0,final='';
 function restart(fresh){active={};request=false;yaw=0;pitch=.065;final='';finishedTrip=null;noteUntil=0;touch.reset();hud.reset();
   p=resetRun(run,cfg,time,ground,fresh);for(const u of scan.units)Object.assign(u,{charge:0,lockAt:null,contact:false,rayAt:time});$('#finish').hidden=true;}
 $('#restart').onclick=()=>restart(false);$('#reset').onclick=()=>restart(true);
 const aim=new T.Vector3();
 function frame(ms){
  const dt=Math.min(.06,Math.max(0,(ms-last)/1000));last=ms;
  const t=touch.state,insideMenu=hud.isOpen;
  if(!insideMenu){
    yaw-=t.lookDX*TOUCH_LOOK_YAW+touch.step(dt)*TOUCH_LOOK_HOLD;
    pitch=T.MathUtils.clamp(pitch-t.lookDY*TOUCH_LOOK_PITCH,-1.23,1.22);
  }else if(drag||t.x||t.z){drag=null;touch.reset();}
  t.lookDX=t.lookDY=0;
  const forward=T.MathUtils.clamp((active.up?1:0)-(active.down?1:0)-t.z,-1,1);
  const right=T.MathUtils.clamp((active.right?1:0)-(active.left?1:0)+t.x,-1,1);
  const dx=p.state==='walk'?right*Math.cos(yaw)-forward*Math.sin(yaw):right;
  const dz=p.state==='walk'?-right*Math.sin(yaw)-forward*Math.cos(yaw):-forward;
  if(run.phase==='playing'&&!insideMenu)step(cfg,p,{dx,dz,use:request,sprint:active.sprint||t.sprint},dt,ground);request=false;
  const can=p.state==='walk'&&Math.abs(p.x+140)<1&&p.z>=148.01&&p.z<149.7;
  if(!insideMenu){time+=dt;
   const scanState=scan.step(p,time,dt,run);
   tickRun(run,scan.units,p,time,dt,scan.blocked);
   danger.textContent=run.phase!=='playing'?'':[...run.gates.values()].some(g=>g.marked)?'TIR IMMINENT • ESQUIVE':scanState.alarm?'REPÉRÉ PAR UNE TOURELLE':scanState.contact?'Détection en cours…':'';
   if(run.events.some(e=>e.kind==='checkpoint'))noteUntil=time+3.4;
   hud.update(cfg,run,p,time,yaw,can);
  }
  status.textContent=p.state==='climb'?'Maintiens le joystick ou la touche avant pour grimper.':time<noteUntil?'Point de reprise enregistré.':'';
  for(let i=0;i<shots.length;i++){
    const bolt=run.bolts[i],m=shots[i];m.visible=!!bolt;if(!bolt)continue;
    tip.set(bolt.at.x,bolt.at.y,bolt.at.z);vec.set(bolt.vel.x,bolt.vel.y,bolt.vel.z).normalize();
    m.position.copy(tip).addScaledVector(vec,-.92);m.scale.y=1.84;m.quaternion.setFromUnitVectors(up,vec);
  }
  if(run.phase!==final){
    final=run.phase;if(final==='arrived')finishedTrip={hp:run.hp,shield:run.shield};
    if(final!=='playing'){
      $('#finish').hidden=false;$('#end-title').textContent=final==='down'?'Approche échouée':'Dernier refuge atteint';
      $('#end-copy').textContent=final==='down'&&run.checkpoint?'Reprise au virage de la vallée.':final==='down'?'Reprise à l’entrée de la vallée.':'Tu es entré dans le bâtiment.';
      $('#restart').hidden=final==='arrived'||!run.checkpoint;
      $('#continue').hidden=final!=='arrived';
    }
  }
  camera.position.set(p.x,p.y+1.67,p.z);
  const a=p.state==='climb'||p.state==='cross'?yaw*.13:yaw;
  aim.copy(camera.position).add(new T.Vector3(-Math.sin(a),Math.tan(pitch),-Math.cos(a)));
  camera.lookAt(aim);
  if(w!==canvas.clientWidth||h!==canvas.clientHeight){w=canvas.clientWidth;h=canvas.clientHeight;R.setSize(w,h,false);camera.aspect=w/Math.max(1,h);camera.updateProjectionMatrix();}
  R.render(S,camera);requestAnimationFrame(frame);
 }
 status.textContent='';requestAnimationFrame(frame);
}catch(e){
 console.error(e);status.textContent='Impossible de charger la vallée.';if(touch?.root)touch.root.hidden=true;
 $('#finish').hidden=false;$('#end-title').textContent='La vallée n’a pas chargé';$('#end-copy').textContent='Tu peux réessayer ou commencer à l’intérieur.';
 $('#continue').hidden=false;$('#continue').textContent='Commencer au Dernier refuge →';
 $('#restart').hidden=true;$('#reset').textContent='Réessayer';$('#reset').onclick=()=>location.reload();
}
