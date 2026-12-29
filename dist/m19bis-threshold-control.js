import {createPanelFeedback} from './interaction-motion.js';
import {bevelBox} from './geo.js';
import {THRESHOLD} from './m19bis-threshold-plan.js';
import {SENTINEL_HALL} from './m19bis-sentinel-plan.js';

export function thresholdConsoleSignal(door){
 if(door.progress>=1)return {key:'open',line:'PASSAGE OUVERT',hint:'HALL DES SENTINELLES',color:'#a9e8cc'};
 if(door.clear)return {key:'clear',line:'PASSAGE DÉGAGÉ',hint:'HERSE EN LEVÉE',color:'#a9e8cc'};
 if(door.opening)return {key:'moving',line:'HERSE EN LEVÉE',hint:'ATTENDRE LE TÉMOIN VERT',color:'#ffc782'};
 return {key:'locked',line:'DÉVERROUILLER',hint:'COMMANDE DU DERNIER SEUIL',color:'#a1d9ff'};
}

export function detailThresholdGate(T,root,{block,bar}){
 const {y,z,gate,travel,panelHeight}=THRESHOLD;
 const top=travel+panelHeight+.12;
 for(const side of [-1,1]){
  const rz=z+side*4.92;
  block('coal',[gate,y+top/2,rz],[1.77,top,.64],.10);
  block('brushed',[gate-.86,y+top/2,z+side*4.70],[.23,top-.10,.35],.048);
  block('black',[gate+.82,y+top/2,z+side*4.69],[.23,top-.05,.33],.042);
  for(const off of [.45,3.8,7.15,10.5,13.85,17.2,20.55]){
   block('iron',[gate-1.0,y+off,rz],[.14,.28,.66],.039);
   bar('brushed',[gate+1.04,y+off,rz],[gate+1.0,y+off-.47,z+side*5.36],.105);
  }
  block('brushed',[gate,y+top+.10,rz],[1.46,.40,.98],.082);
 }
 for(const s of [-1,1])
  block('brushed',[gate+s*.91,y+top+.20,z],[.33,.42,10.3],.089);
 const light=new T.MeshStandardMaterial({color:0xb8c1c6,emissive:0xffa660,emissiveIntensity:.75});
 for(const d of [-1,1]){
  const m=new T.Mesh(bevelBox(.097,.21,.78,.045,1),light);
  m.position.set(gate-1.04,y+2.35,z+d*4.95);root.add(m);
 }
 return (s,t)=>{
  light.emissive.setHex(s.clear?0x83dfbf:0xffa660);
  light.emissiveIntensity=s.opening&&!s.clear?.52+.24*Math.sin(t*7):.72;
 };
}

export function detailThresholdControl(T,root,metal,{block,bar}){
 const {y,z,control}=THRESHOLD,x=control.x,zz=control.z;
 block('black',[x,y+.093,zz],[.84,.186,.66],.046);
 block('brushed',[x+.08,y+.61,zz],[.55,.91,.58],.073);
 for(let i=0;i<5;i++)block('black',[x-.21,y+.422+i*.090,zz],[.048,.033,.41],0);
 block('brushed',[x-.012,y+1.064,zz],[.85,.152,.66],.061);
 const pivot=new T.Group();pivot.position.set(x-.12,y+1.285,zz);pivot.rotation.y=-Math.PI*.50;
 const head=new T.Group();head.rotation.x=-.30;pivot.add(head);root.add(pivot);
 head.add(new T.Mesh(bevelBox(.64,.39,.095,.040,1),metal.black));
 const cv=document.createElement('canvas');cv.width=384;cv.height=192;
 const c=cv.getContext('2d'),t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;
 const face=new T.Mesh(new T.PlaneGeometry(.557,.301),new T.MeshBasicMaterial({map:t,toneMapped:false}));
 head.add(face);face.position.z=.05;
 for(const d of [-1,1]){
  bar('iron',[x+.28,y+.43,zz+d*.105],[x+.385,y+.23,zz+d*.105],.037);
  bar('black',[x+.385,y+.23,zz+d*.105],[x+.385,y+.040,zz+d*.105],.035);
 }
 block('brushed',[x+.37,y+.038,zz],[.22,.065,.37],0);
 let previous='';const motion=createPanelFeedback();
 const update=(door)=>{
  face.material.color.setScalar(motion.update(door.progress>=1?'done':door.opening||door.clear?'working':'ready').brightness);
  const o=thresholdConsoleSignal(door);
  if(o.key===previous)return;
  previous=o.key;
  c.fillStyle='#13222b';c.fillRect(0,0,384,192);
  c.strokeStyle='#5e737c';c.strokeRect(7,7,370,178);
  c.fillStyle='#d5eff8';c.font='19px monospace';c.fillText('DERNIER SEUIL / 10',24,46);
  c.fillStyle=o.color;c.fillRect(23,76,8,35);
  c.font='bold 23px monospace';c.fillText(o.line,47,103);
  c.fillStyle='#b9d1da';c.font='16px monospace';c.fillText(o.hint,24,150);
  t.needsUpdate=true;
 };
 update({progress:0});return {update,signal:()=>previous};
}

export function detailHallJoint({block,bar}){
 const {y,z,end}=THRESHOLD,x=end-.20;
 block('brushed',[x,y+.042,z],[.43,.032,8.19],0);
 for(const d of [-1,1]){
  for(let i=0;i<4;i++)block('iron',[x+d*.11,y+.064,z+d*(.44+i*.96)],[.045,.014,.067],0);
  bar('brushed',[SENTINEL_HALL.start+.41,y+.50,z+d*4.55],[end+.24,y+.56,z+d*4.50],.042,.042);
  block('black',[end+.09,y+.133,z+d*4.46],[.93,.11,.14],.028);
 }
}
