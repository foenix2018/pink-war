import {createPanelFeedback} from './interaction-motion.js';
import {bevelBox} from './geo.js';
import {FACTORY_CONSOLE,FACTORY_EXIT,FACTORY_GATE,FACTORY_Y,FACTORY_Z} from './m19bis-factory-plan.js';
import {THRESHOLD} from './m19bis-threshold-plan.js';

export function factoryConsoleStatus(state){
 if(state.open)return {key:'open',line:'PASSAGE LIBRE',small:'ATELIER ISOLÉ',color:'#a7f0cb'};
 if(state.moving)return {key:'moving',line:'HERSE EN LEVÉE',small:'ATTENDRE LE TÉMOIN VERT',color:'#ffc987'};
 if(state.remaining>0)return {key:'locked',line:'CHAÎNE ACTIVE',small:'COMMANDE VERROUILLÉE',color:'#ffad9a'};
 return {key:'ready',line:'ISOLER LA CHAÎNE',small:'COMMANDE DISPONIBLE',color:'#9dd9ff'};
}

export function buildFactoryPanel(T,group,mats,{box,rod}){
 const y=FACTORY_Y,z=FACTORY_Z,heads=[];
 for(const [index,p] of [FACTORY_CONSOLE,FACTORY_EXIT].entries()){
  const x=p.x,zz=z+(index?1.56:1.65),w=index?.74:.87;
  box('coal',[x,y+.089,zz],[.87,.178,w],0,.042);
  box('serviceSteel',[x+.08,y+.61,zz],[.53,.91,w-.10],0,.073);
  box('dark',[x-.22,y+.56,zz],[.086,.66,w-.16],0,0);
  for(let i=0;i<5;i++)box('iron',[x-.268,y+.42+i*.087,zz],[.044,.032,w-.22],0,0);
  box('serviceSteel',[x-.02,y+1.069,zz],[.91,.163,w],0,.060);
  const pivot=new T.Group();pivot.position.set(x-.12,y+1.303,zz);pivot.rotation.y=-Math.PI*.5;group.add(pivot);
  const head=new T.Group();head.rotation.x=-.30;pivot.add(head);
  const frame=new T.Mesh(bevelBox(w-.044,.412,.092,.032,1),mats.dark);head.add(frame);
  const cv=document.createElement('canvas');cv.width=384;cv.height=192;
  const c=cv.getContext('2d'),t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;
  const face=new T.Mesh(new T.PlaneGeometry(w-.12,.323),new T.MeshBasicMaterial({map:t,toneMapped:false}));
  face.position.z=.049;head.add(face);
  for(const s of [-1,1]){
   const az=zz+s*.122;
   rod('iron',[x+.31,y+.51,az],[x+.42,y+.27,az],.041);
   rod('dark',[x+.42,y+.27,az],[x+.42,y+.038,az],.041);
  }
  box('serviceSteel',[x+.40,y+.045,zz],[.18,.068,.37],0,0);
  let old='';const motion=createPanelFeedback({isolates:index===0});
  heads.push({update(o){
   face.material.color.setScalar(motion.update(o.key==='open'||o.key==='egress'?'done':o.key==='moving'?'working':'ready').brightness);
   if(old===o.key)return;
   old=o.key;c.fillStyle='#13222b';c.fillRect(0,0,384,192);
   c.strokeStyle='#5e737c';c.strokeRect(7,7,370,178);
   c.fillStyle='#d5eff8';c.font='19px monospace';c.fillText(index?'SORTIE / 09':'ARRÊT CHAÎNE / 09',24,46);
   c.fillStyle=o.color;c.fillRect(23,76,8,35);
   c.font='bold 22px monospace';c.fillText(o.line,47,103);
   c.fillStyle='#b9d1da';c.font='16px monospace';c.fillText(o.small,24,150);
   t.needsUpdate=true;
  },signal:()=>old});
 }
 function update(state){
  heads[0].update(factoryConsoleStatus(state));
  heads[1].update(state.open?{key:'egress',line:'VERS LE PONT',small:'ACCÈS AU DERNIER SEUIL',color:'#b8e3ff'}:factoryConsoleStatus(state));
 }
 update({remaining:3});return {update,signal:heads[0].signal};
}

export function detailFactoryGateFrame(T,group,{box,rod}){
 const gate=FACTORY_GATE,y=FACTORY_Y,z=FACTORY_Z,top=gate.h+gate.travel;
 for(const d of [-1,1]){
  const rz=z+d*(gate.half+.295);
  box('coal',[gate.x,y+top*.5,rz],[1.13,top,1.10],0,.092);
  for(const s of [-1,1]){
   box('serviceSteel',[gate.x+s*.563,y+top*.5,rz-d*.235],[.118,top-.09,.154],0,.025);
   for(const h of [.4,1.89,3.98,5.49,8.52,10.05])
    box('iron',[gate.x+s*.65,y+h,rz],[.129,.15,.307],0,.035);
  }
 }
 for(const s of [-1,1]){
  box('coal',[gate.x+s*.607,y+(gate.h+top)/2+.05,z],[.26,gate.travel+.14,gate.half*2+1.06],0,.115);
  box('serviceSteel',[gate.x+s*.737,y+gate.h+.18,z],[.13,.37,gate.half*2+.97],0,.060);
 }
 box('serviceSteel',[gate.x,y+.023,z],[.45,.034,gate.half*2-.25],0,0);
 for(const d of [-1,1])
  box('amber',[gate.x-.08,y+.043,z+d*(gate.half-.27)],[.36,.015,.22],0,0);
 const m=new T.MeshStandardMaterial({color:0xb8c1c6,emissive:0xffa660,emissiveIntensity:.7});
 const l=new T.Mesh(bevelBox(.095,.154,1.14,.033,1),m);
 l.position.set(gate.x-.829,y+gate.h+.20,z);group.add(l);
 return (s,t)=>{
  m.emissive.setHex(s.open?0x88e8c1:0xffa660);
  m.emissiveIntensity=s.moving?.54+.24*Math.sin(t*7):.77;
 };
}

export function detailBridgeJoint({box,rod}){
 const x=THRESHOLD.start+1.13,y=THRESHOLD.y,z=THRESHOLD.z;
 box('serviceSteel',[x,y+.028,z],[.49,.033,THRESHOLD.halfWidth*2-.97],0,0);
 for(const h of [-.14,.14])for(let i=0;i<8;i++)
  box('dark',[x+h,y+.047,z+(i-3.5)*.98],[.066,.014,.078],0,0);
 for(const s of [-1,1]){
  rod('iron',[x-.63,y+3.45,z+s*4.77],[x+.42,y+4.22,z+s*4.66],.078);
  box('serviceSteel',[x-.63,y+3.45,z+s*4.75],[.19,.47,.29],0,.055);
 }
}
