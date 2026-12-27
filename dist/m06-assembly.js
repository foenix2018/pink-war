// Dramatisation originale de l'assemblage BR-11 : accessoires et animation, aucune logique d'ennemi.
import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

export const ASSEMBLY_RAIL=Object.freeze({x:68,head:-8,tail:52,floor:1.2});
export const assemblyZone=z=>z>=36?0:z>=14?1:2;
export const zonePower=(running,cuts,z)=>!!running&&!cuts.has('disj-'+(assemblyZone(z)+1));
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
export function approachMachine(value,target,dt,rate){const step=Math.max(0,Math.min(.1,Number(dt)||0))*rate;return value+Math.sign(target-value)*Math.min(Math.abs(target-value),step);}
export function conveyorTarget(running,cuts){return running&&!cuts.has('disj-2')?1:0;}
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
export function assemblyPose(time,offset,energized=true,reduced=false){
 const u=((time+offset)%9+9)%9;
 if(!energized||reduced)return {sweep:.03,bend:.12,reach:.27,scan:0};
 const reach=smooth((u-.8)/2.0)*(1-smooth((u-5.8)/2.2));
 const scan=(.72+.28*Math.sin(u*19))*smooth((u-3.05)/.2)*(1-smooth((u-5.12)/.35));
 return {sweep:.13*Math.sin(u*.75)*(1-reach*.85),bend:.08+reach*.57,reach:.27+reach*.88,scan};
}
export function assemblyMotion(z,dt,on){
 return on? ASSEMBLY_RAIL.head+((z-ASSEMBLY_RAIL.head+Math.max(0,dt)*.46)%(ASSEMBLY_RAIL.tail-ASSEMBLY_RAIL.head)):z;
}

export function createM06Assembly(T,root,M,{low=false}={}){
 let kit=null;const setKit=v=>{kit=v;};
 const armList=[],gates=[],v=new T.Object3D();
 const box=new T.BoxGeometry(1,1,1);
 const barrel=new T.CylinderGeometry(1,1,1,low?10:16);
 const chamfer=new T.CylinderGeometry(.76,1,1,8,1,false,Math.PI/8);
 const hood=new T.CylinderGeometry(.72,.88,1,6,1,false,Math.PI/6);
 const sphere=new T.SphereGeometry(1,10,7);
 const hot=new T.MeshBasicMaterial({color:0xffe6a1,toneMapped:false});
 const dim=new T.MeshBasicMaterial({color:0xa2322c,toneMapped:false});
 const green=new T.MeshBasicMaterial({color:0x91e4cd,toneMapped:false});
 const lit=new T.MeshBasicMaterial({color:0xffbd66,toneMapped:false});
 const axial=(g,m,a,b,w,d=w,geo=barrel)=>{
  const A=new T.Vector3(...a),B=new T.Vector3(...b);
  const mid=A.clone().lerp(B,.5),dif=B.sub(A);
  add(g,m,mid.toArray(),[w,dif.length(),d],geo,new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dif.normalize()));
 };
 function add(g,m,pos,s,geo=box,rot=null){
  if(!g.has(m))g.set(m,[]);v.position.set(...pos);v.scale.set(...s);v.quaternion.identity();if(rot)v.quaternion.copy(rot);
  v.updateMatrix();g.get(m).push((geo.index?geo.toNonIndexed():geo.clone()).applyMatrix4(v.matrix));
 }
 function emit(g,parent,tag=''){for(const [m,geos] of g){
  const merged=mergeGeometries(geos);geos.forEach(o=>o.dispose());
  if(merged){const mesh=new T.Mesh(merged,m);if(tag)mesh.name=tag;parent.add(mesh);}
 }}
 function rail(o){
  const g=new Map(),{x,z,hz}=o;
  for(const s of [-1,1]){
   add(g,M.steel,[x+s*1.72,.88,z],[.16,.22,2*hz-.2]);
   add(g,M.oxidised,[x+s*1.59,.48,z],[.10,.18,2*hz-.21]);
   for(let p=-hz+1;p<hz;p+=3){
    add(g,M.plate,[x+s*1.8,.22,z+p],[.25,.44,.72],chamfer);
    add(g,M.dark,[x+s*1.8,.61,z+p],[.20,.36,.78],chamfer);
    for(const k of [-1,1])add(g,M.rust,[x+s*1.83,.29,z+p+k*.24],[.055,.085,.055],chamfer);
   }
  }
  for(const p of [-hz+.42,hz-.42]){
   add(g,M.oxidised,[x,.97,z+p],[3.72,.33,.32]);
   for(const s of [-1,1])add(g,M.yellow,[x+s*1.32,1.15,z+p],[.62,.06,.33]);
  }
  emit(g,root,'M06 rail assemblage');
  for(const z of [4,22,44]){
   const station=new T.Group();station.position.set(x,0,z);root.add(station);
   const staticParts=new Map(),lenses=new Map();
   for(const side of [-1,1]){
    const xx=side*1.77;
    add(staticParts,M.graphite,[xx,1.52,0],[.20,3.04,.68],chamfer);
    axial(staticParts,M.oxidised,[xx,.45,0],[xx,3.35,0],.115,.21,hood);
    axial(staticParts,M.yellow,[xx,2.4,0],[xx*.87,4.52,0],.165,.24,hood);
    axial(staticParts,M.steel,[xx*.93,3.80,.10],[xx*.57,4.60,.10],.09,.12,hood);
    add(staticParts,M.dark,[xx*.97,2.72,.34],[.23,.69,.08]);
    add(lenses,green,[xx*.97,2.76,.39],[.071,.41,.035]);
    add(lenses,green,[xx*.97,4.30,-.20],[.085,.25,.056],barrel);
   }
   axial(staticParts,M.plate,[-1.60,4.54,0],[1.60,4.54,0],.24,.30,hood);
   axial(staticParts,M.graphite,[-.95,4.38,.29],[.95,4.38,.29],.14,.11,hood);
   add(staticParts,M.yellow,[0,4.48,-.325],[.98,.16,.086]);
   for(let j=0;j<4;j++)add(lenses,green,[(j-1.5)*.49,4.29,0],[.29,.061,.14]);
   if(!kit?.attach('ASSEMBLY_GATE',station))emit(staticParts,station);else for(const geos of staticParts.values())geos.forEach(x=>x.dispose());
   const lights=new T.Group();emit(lenses,lights);station.add(lights);gates.push({lights,z});
  }
 }
 function cradle(parent){
  const g=new Map();
  for(const s of [-1,1]){
   add(g,M.graphite,[s*.76,.035,0],[.27,.14,1.25],chamfer);
   add(g,M.yellow,[s*.87,.15,.41],[.18,.24,.20],chamfer);
   add(g,M.steel,[s*.66,.14,-.43],[.16,.22,.21],barrel);
  }
  add(g,M.oxidised,[0,.025,0],[1.54,.12,1.10],chamfer);
  const piece=new T.Group();if(!kit?.attach('ASSEMBLY_CRADLE',piece))emit(g,piece);else for(const geos of g.values())geos.forEach(x=>x.dispose());parent.add(piece);return piece;
 }
 function arm(o,offset){
  const base=new T.Group();base.name='BR-11 · cellule de manutention';
  base.position.set(o.x,0,o.z);base.rotation.y=o.x<68?Math.PI/2:-Math.PI/2;root.add(base);
  const pedestal=new Map();add(pedestal,M.plate,[0,.13,0],[.83,.26,.80],chamfer);
  add(pedestal,M.graphite,[0,.42,0],[.65,.43,.65],barrel);
  add(pedestal,M.yellow,[0,.61,0],[.56,.18,.56],chamfer);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;add(pedestal,M.dark,[.66*Math.cos(a),.28,.65*Math.sin(a)],[.056,.08,.056],chamfer);}
  if(!kit?.attach('ARM_BASE',base))emit(pedestal,base);else for(const geos of pedestal.values())geos.forEach(x=>x.dispose());
  const swivel=new T.Group(),elbow=new T.Group(),wrist=new T.Group();swivel.position.y=.68;
  elbow.position.set(0,1.56,.41);wrist.position.set(0,.15,1.37);
  base.add(swivel);swivel.add(elbow);elbow.add(wrist);
  const lower=new Map(),upper=new Map(),head=new Map();
  add(lower,M.graphite,[0,.12,0],[.38,.35,.37],sphere);
  axial(lower,M.yellow,[0,.19,.04],[0,1.56,.41],.31,.23,hood);
  axial(lower,M.plate,[-.27,.36,.18],[-.27,1.42,.48],.080);
  axial(lower,M.dark,[.225,.25,.20],[.225,1.27,.42],.060);
  for(const s of [-1,1])axial(lower,M.steel,[s*.20,1.56,.41],[s*.34,1.56,.41],.18);
  add(upper,M.dark,[0,0,0],[.28,.28,.25],sphere);
  axial(upper,M.yellow,[0,.07,.07],[0,.15,1.30],.26,.20,hood);
  for(const s of [-1,1])axial(upper,M.graphite,[s*.22,.08,.19],[s*.18,.12,1.22],.066);
  axial(head,M.graphite,[0,0,-.17],[0,0,.49],.24,.17,chamfer);
  for(const s of [-1,1]){
   axial(head,M.steel,[s*.13,-.04,.24],[s*.18,-.21,.51],.054,.04);
   axial(head,M.dark,[s*.18,-.21,.51],[s*.08,-.28,.58],.052,.045);
  }
  for(const [name,parts,parent] of [['ARM_LOWER',lower,swivel],['ARM_UPPER',upper,elbow],['ARM_WRIST',head,wrist]]){if(!kit?.attach(name,parent))emit(parts,parent);else for(const geos of parts.values())geos.forEach(x=>x.dispose());}
  const status=new T.Mesh(sphere,green);status.position.set(0,.70,-.47);status.scale.set(.11,.072,.062);base.add(status);
  const tip=new T.Mesh(sphere,hot);tip.position.set(0,-.235,.56);tip.scale.setScalar(.115);wrist.add(tip);
  armList.push({base,swivel,elbow,wrist,status,tip,offset,z:o.z});
 }
 function update(t,running,cuts,reduced,dt=1/60){
  let active=0,scanning=0;
  for(const a of armList){
   const on=zonePower(running,cuts,a.z),idle=!on||reduced;a.dt=dt;
   if(on)active++;
   if(!idle||!a.poseIdle||(!reduced&&!on&&a.lastPose&&(Math.abs(a.lastPose.bend-.12)+Math.abs(a.lastPose.reach-.27)+Math.abs(a.lastPose.sweep-.03)>.0001))){
    const p=assemblyPose(t,a.offset,on,reduced);
    if(!on&&!reduced){const q=a.lastPose||p;for(const k of ['sweep','bend','reach'])p[k]=approachMachine(q[k],p[k],a.dt||0,1.4);p.scan=0;}a.lastPose={...p};
    a.swivel.rotation.y=p.sweep;
    a.elbow.rotation.x=p.bend;
    a.wrist.position.z=1.28+p.reach*.33;a.wrist.rotation.x=-p.bend*.83;
    a.tip.visible=p.scan>.09;a.tip.scale.setScalar(.087+p.scan*.128);
   }
   a.poseIdle=idle;
   const material=on?(a.tip.visible?lit:green):dim;
   if(a.status.material!==material)a.status.material=material;
   if(a.tip.visible)scanning++;
  }
  let gatesOn=0;
  for(const gate of gates){
   const on=zonePower(running,cuts,gate.z);if(on)gatesOn++;
   if(gate.powered!==on){
    for(const m of gate.lights.children)m.material=on?green:dim;
    gate.powered=on;
   }
  }
  return{arms:armList.length,active,scanning,gates:gates.length,gatesOn,stopped:[...cuts].sort(),rail:!!running};
 }
 return{rail,cradle,arm,update,setKit};
}
