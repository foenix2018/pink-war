import {rdPoint,RD_PARK} from './aegis-rd-layout.js?v=rd6-grand-hall';

// Repère Blender converti en glTF. Le dessus du pont est à 32 unités du sol.
const unit=.0067,{x:bayX,z:bayZ}=RD_PARK.t01,rise=32*unit;
// Le banc est modélisé nez vers -x ; il est posé nez vers la sortie (+z).
const place=(dx,dz)=>({x:bayX+dz,z:bayZ-dx}),pupitre=place(-3.74,1.5);
export const T01_STATION=Object.freeze({
 id:'rd-t01',room:'rd-grotte',name:'AEGIS T-01',action:'Essayer le 4×4 sur le banc',
 ...rdPoint(pupitre.x,pupitre.z),radius:1.35,
});
/** Place et regard au retour du simulateur : devant le pupitre, tourné vers l'engin. */
export const T01_ARRIVEE=Object.freeze((()=>{const p=rdPoint(pupitre.x,pupitre.z),v=rdPoint(bayX,bayZ);return {x:p.x,z:p.z,elevation:p.y??0,yaw:Math.atan2(p.x-v.x,p.z-v.z)};})());
/** Essai routier : poste choisi et sphères connectées au banc. */
export function essaiURL({characterId,poste='pilote',gaby=false,cara=false,quality=null,renderer=null,terrain=null,suit=null}){
 const q=new URLSearchParams({character:characterId==='lylu'?'lylu':'ghju',poste:poste==='tireur'?'tireur':'pilote',gaby:gaby?'1':'0',cara:cara?'1':'0'});
 if(suit==='civil'||/^[1-7]$/.test(String(suit??'')))q.set('suit',String(suit));
 if(terrain==='ile')q.set('terrain','ile');if(renderer==='webgl')q.set('renderer','webgl');if(quality)q.set('quality',quality);return './t01-essai.html?'+q;
}
function body(id,x,y,z,w,d,h){
 const q=place((x-429)*unit,-y*unit);
 return {id:'rd-t01-'+id,kind:'rd-equipment',...rdPoint(q.x,q.z,rise+z*unit),
  hx:w*unit/2,hz:d*unit/2,height:h*unit,mantle:false,traversalFloor:true};
}
export function installT01(layout){
 layout.stations.push({...T01_STATION});
 layout.colliders.push(
  body('pont',429,0,-32,946,344,32),body('pupitre',33,-224,-32,84,102,205),
  body('avant',173,0,74,222,228,147),body('treuil',52,0,84,43,117,91),
  body('plancher',399,0,62,281,222,83),body('arceau',367,0,145,222,201,167),
  body('plateau',641,0,94,334,238,115),body('tourelle',650,0,208,171,94,88),
  body('traverse',158,0,416,24,382,27));
 for(const side of [-1,1]){
  layout.colliders.push(body('seuil'+side,429,side*186,-32,865,74,32),
   body('borne'+side,516,side*106,139,92,77,107),body('portique'+side,980,side*216,-32,72,62,474),
   body('rail'+side,560,side*216,407,712,36,43));
  for(const x of [211,675])layout.colliders.push(body('roue'+x+'-'+side,x,132*side,0,148,60,154));
 }
}

// Le banc est indépendant de l'état de mission et des sphères du foyer.
// Gaby intercepte les impacts simulés. Sans Cara le tir suit l'axe du canon.
export const T01_CYCLE=5.4;
const targets=[1,-1,0];
export function t01Frame({gaby,cara},elapsed){
 const running=elapsed>=0&&elapsed<T01_CYCLE;
 const index=running?Math.min(2,Math.floor(elapsed/1.8)):2;
 const phase=elapsed-index*1.8,goal=targets[index],prev=targets[index-1]||0;
 const a=Math.max(0,Math.min(1,phase/.74)),t=a*a*(3-2*a);
 const yaw=running&&cara?Math.atan2(105*(prev+(goal-prev)*t),936-659):0;
 const fire=running&&phase>=.84&&phase<1.17;
 const shots=running?index+Number(phase>=.84):elapsed>=T01_CYCLE?3:0;
 const hits=cara?shots:Number(shots===3);
 return {running,yaw,fire,shots,hits,blocked:gaby?shots:0,shield:gaby&&running,
  recoil:fire?.052*Math.sin(Math.PI*(phase-.84)/.33):0,
  pulseLength:((936-659)/Math.cos(yaw)-(733-659))/162};
}
export function createT01Bench(root){
 const find=name=>{
  const node=root.getObjectByName(name);
  if(!node)throw Error('AEGIS T-01 / pièce absente '+name);
  return node;
 };
 const turret=find('Azimut'),barrel=find('Canon'),flash=find('Impulsion');
 const shield=find('Bouclier'),gaby=find('Gaby'),cara=find('Cara');
 const platform=find('Banc'),truck=find('Vehicule');
 // Le panneau de cibles sort du sol le temps d'un tir d'essai : sinon l'arrière du 4×4 reste libre.
 const cibles=root.getObjectByName('Cibles'),RENTRE=-3.3;let leve=0,avantTemps=0;if(cibles){cibles.position.y=RENTRE;cibles.visible=false;}
 barrel.attach(flash);
 const origin=barrel.position.x;
 shield.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.depthWrite=false;o.renderOrder=3;}});
 const state={gaby:true,cara:true};
 let started=null,clock=0,frame=t01Frame(state,-1);
 function update(time,force=false){
  const dt=Math.max(0,Math.min(.1,time-avantTemps));avantTemps=clock=time;
  if(cibles){const but=frame.running?1:0;if(leve!==but){leve+=Math.sign(but-leve)*Math.min(Math.abs(but-leve),dt*1.6);const k=leve*leve*(3-2*leve);cibles.position.y=RENTRE*(1-k);cibles.visible=leve>0;}}
  if(!force&&!frame.running)return false;
  const wasRunning=frame.running;
  frame=t01Frame(state,started===null?-1:time-started);
  gaby.visible=state.gaby;cara.visible=state.cara;shield.visible=frame.shield;
  turret.rotation.y=frame.yaw;barrel.position.x=origin-frame.recoil;
  flash.visible=frame.fire;flash.scale.x=frame.pulseLength+frame.recoil/(162*unit);
  if(frame.shield)shield.traverse(o=>{if(o.isMesh)o.material.opacity=frame.fire?.29:.105;});
  return wasRunning&&!frame.running;
 }
 function command(id){
  if(frame.running||!['gaby','cara','test'].includes(id))return false;
  started=id==='test'?clock:null;
  if(id!=='test')state[id]=!state[id];
  update(clock,true);return true;
 }
 function panel(onCommand){
  const button=(id,label,sub,active=false)=>({id:'t01-'+id,label,sub,active,disabled:frame.running,onSelect:()=>onCommand(id)});
  return {title:T01_STATION.name,kicker:'AEGIS · BANC D’ESSAI',
   body:['Simulation sur plateforme. Les sphères restent disponibles pour la mission.',
    frame.running?'Cycle en cours…':frame.shots?'Dernier essai · '+frame.hits+'/3 cibles atteintes · '+frame.blocked+'/3 impacts interceptés.':'Prends le volant ou le poste de tir dans le simulateur. Gaby et Cara y gardent la place choisie ici.'],
   buttons:[button('volant','Prendre le volant','Simulateur · propulsion électrique'),
    button('tireur','Poste de tir','Simulateur · tourelle sur cibles'),
    button('gaby','Gaby · Bouclier',state.gaby?'GAB-1 connectée':'Poste libre',state.gaby),
    button('cara','Cara · Aide à la visée',state.cara?'CAR-14 connectée':'Poste libre',state.cara),
    button('test','Lancer le tir d’essai','Trois tirs simulés · 5,4 s')]};
 }
 update(0,true);
 return {root,platform,truck,command,update,panel,snapshot:()=>({...state,...frame})};
}

export async function loadT01(T,loadGLB){
 const root=await loadGLB(new URL('./assets/aegis-rd/aegis-t01.glb.gz?v=2',import.meta.url));
 const bench=createT01Bench(root);
 // L'engin entier d'un bloc (caisse, tourelle, sphères) : quand le 4×4 est sorti, seul le banc reste.
 const engin=new T.Group();engin.name='T-01 garé';for(const o of [...root.children])if(o!==bench.platform)engin.add(o);root.add(engin);
 root.name='AEGIS T-01';root.position.set(bayX,rise,bayZ);root.rotation.y=Math.PI/2;
 root.userData.planqueVivant=true;root.userData.toujoursVu=true;
 let triangles=0,batches=0;
 root.traverse(o=>{
  if(!o.isMesh)return;
  triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;batches++;
  o.castShadow=false;o.receiveShadow=false;o.userData.noWorldShadow=true;
  if(o.material.transparent)o.material.depthWrite=false;
 });
 // Le projecteur suit la traverse lumineuse au-dessus du capot.
 const lamp=new T.PointLight(0xfff5f4,27,6.8,2);
 lamp.position.set(-1.75,2.74,0);root.add(lamp);
 let onComplete;
 const snapshot=()=>({...bench.snapshot(),visible:root.visible,triangles,batches});
 function update(l,wide,t){
  root.visible=wide||Math.hypot(l.x-bayX,l.z-bayZ)<22;
  if(bench.update(t))onComplete?.(bench.snapshot());
 }
 return {...bench,truck:engin,snapshot,update,onComplete(fn){onComplete=fn;}};
}
