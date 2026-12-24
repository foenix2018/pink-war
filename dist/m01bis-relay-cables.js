import {limb,merge} from './geo.js';
import {attachRelaySparksV2} from './m01bis-relay-sparks.js?v=nano-sparks-v2';

export const RELAY_CABLE_TAG='m01-order-relay-cable';
const X=74.4,Z=-86.12;
const tips=[[2.59,3.21,2.29],[2.30,4.52,2.04],[1.99,6.42,1.77],[1.66,8.80,1.47],[1.29,10.70,1.16]];
// The three power runs share the accessible west face and are all
// readable from the gate side of the carrefour. There are no hidden runs.
export const RELAY_CABLES=Object.freeze([126,198,270].map(deg=>{
 const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
 return Object.freeze(tips.map(([dx,y,dz])=>Object.freeze([X+dx*c,y,Z+dz*s])));
}));
const at=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

// Isolate only the old optical ring/antenna and authored conduit faces,
// leaving every other emitter of the original Meshopt GLB untouched.
function isolateOriginal(T,root){
 let o;
 root.traverse(n=>{
  if(n.isMesh&&n.parent?.name==='Viaduc07_Source_lumineuse_·_magenta_sous_verre'&&n.geometry.index?.count===5580)o=n;
 });
 if(!o)return null;
 const g=o.geometry,source=g.index.array;
 const ring=o.clone(false),ringGeom=new T.BufferGeometry();
 for(const [name,attribute] of Object.entries(g.attributes))ringGeom.setAttribute(name,attribute);
 ringGeom.setIndex(new T.BufferAttribute(source.slice(0,572*3),1));
 ring.geometry=ringGeom;ring.material=o.material.clone();ring.name='Relais d’ORDRE / anneau et antenne';
 const remainder=source.slice(572*3,1580*3);
 g.setIndex(new T.BufferAttribute(remainder,1));
 o.parent.add(ring);
 return ring;
}
function sealedGeometry(geometries){
 const merged=merge(geometries);for(const g of geometries)g.dispose();return merged;
}
function cordGeometry(pts,cuts,low){
 const all=[];
 for(let i=0;i<pts.length-1;i++){
  const interval=cuts?.idx===i?[[0,cuts.u-cuts.w],[cuts.u+cuts.w,1]]:[[0,1]];
  for(const [a,b] of interval)if(b-a>.009)
   all.push(limb(at(pts[i],pts[i+1],a),at(pts[i],pts[i+1],b),.128,.128,low?7:10));
 }
 return sealedGeometry(all);
}
function locateCut(T,pts,where){
 const p=new T.Vector3(where.x,where.y,where.z),line=new T.Line3(),tmp=new T.Vector3();
 let dist=Infinity,result=null;
 for(let i=0;i<pts.length-1;i++){
  line.start.fromArray(pts[i]);line.end.fromArray(pts[i+1]);
  const d=line.closestPointToPoint(p,true,tmp).distanceToSquared(p),w=.138/line.distance();
  const u=T.MathUtils.clamp(line.closestPointToPointParameter(p,true),w+.025,1-w-.025);
  if(d<dist){dist=d;result={idx:i,u,w,spot:at(pts[i],pts[i+1],u+w)};}
 }
 return result;
}
export function normalizeRelayCuts(entries){
 const seen=new Set(),out=[];
 if(!Array.isArray(entries))return out;
 for(const hit of entries){
  if(hit?.stationTag!==RELAY_CABLE_TAG||!Number.isInteger(hit.stationChannel)||
     !RELAY_CABLES[hit.stationChannel]||seen.has(hit.stationChannel)||
     ![hit.x,hit.y,hit.z].every(Number.isFinite)||hit.y<3||hit.y>11||
     Math.hypot(hit.x-X,hit.z-Z)>3.25)continue;
  const {stationChannel,x,y,z}=hit;
  seen.add(stationChannel);out.push({stationTag:RELAY_CABLE_TAG,stationChannel,x,y,z});
 }
 return out;
}
export function attachRelayCables(T,parent,{low=false}={}){
 const group=new T.Group();group.name='Relais d’ORDRE / trois cordons sous tension';
 const oldRing=isolateOriginal(T,parent),ringColor=oldRing?.material.color.clone(),ringGlow=oldRing?.material.emissiveIntensity;
 const on=new T.MeshStandardMaterial({color:0xd43b77,emissive:0xff246c,emissiveIntensity:2.55,roughness:.43,metalness:.18});
 const off=new T.MeshStandardMaterial({color:0x4a2b3c,roughness:.73,metalness:.26});
 const seal=new T.MeshStandardMaterial({color:0x4b5560,roughness:.62,metalness:.61});
 const collar=[],cuts=new Map(),edges=[];
 for(const pts of RELAY_CABLES){
  for(const [j,t,r,w] of [[0,.03,.212,.12],[0,.19,.165,.041],[1,.55,.175,.057],[2,.45,.174,.057],[3,.87,.196,.075],[3,.97,.224,.095]]){
   const a=pts[j],b=pts[j+1];
   collar.push(limb(at(a,b,t-w),at(a,b,t+w),r,r,low?6:9));
  }
 }
 const live=new T.Mesh(new T.BufferGeometry(),on),dead=new T.Mesh(new T.BufferGeometry(),off);
 live.name='Cordons sous tension';dead.name='Cordons hors tension';
 live.userData.stationTag=RELAY_CABLE_TAG;
 live.userData.stationChannelForFace=face=>edges.find(e=>face<e.end)?.id??-1;
 for(const mesh of [live,dead]){mesh.userData.noWorldShadow=true;group.add(mesh);}
 function updateGeometry(){
  edges.length=0;let count=0;const now=[],past=[];
  for(const [id,pts] of RELAY_CABLES.entries()){
   const cut=cuts.get(id),geometry=cordGeometry(pts,cut,low);
   if(cut)past.push(geometry);
   else{count+=geometry.attributes.position.count/3;edges.push({id,end:count});now.push(geometry);}
  }
  for(const [mesh,ll] of [[live,now],[dead,past]]){
   mesh.geometry.dispose();mesh.geometry=ll.length?sealedGeometry(ll):new T.BufferGeometry();mesh.visible=!!ll.length;
  }
 }
 updateGeometry();
 const fitting=new T.Mesh(sealedGeometry(collar),seal);fitting.name='Colliers et douilles / acier';fitting.userData.noWorldShadow=true;
 fitting.receiveShadow=true;group.add(fitting);
 const sparks=attachRelaySparksV2(T,group,{low});
 let powered=true;
 function power(onState){
  if(powered===!!onState)return;
  powered=!!onState;
  live.material=powered?on:off;live.userData.stationTag=powered?RELAY_CABLE_TAG:undefined;
  if(oldRing){
   if(powered){oldRing.material.color.copy(ringColor);oldRing.material.emissiveIntensity=ringGlow;}
   else {oldRing.material.color.setHex(0x53414c);oldRing.material.emissiveIntensity=0;}
  }
  group.name=powered?'Relais d’ORDRE / trois cordons sous tension':'Relais d’ORDRE / alimentation coupée';
 }
 function sever(hit,{spark=true}={}){
  const [clean]=normalizeRelayCuts([hit]);if(!powered||!clean||cuts.has(clean.stationChannel))return false;
  const j=clean.stationChannel,cut=locateCut(T,RELAY_CABLES[j],clean);
  cuts.set(j,cut);updateGeometry();
  if(cuts.size===RELAY_CABLES.length)power(false);
  if(spark)sparks.trigger(j,cut.spot,hit.normal);
  return true;
 }
 // Balle d'un combat : premier cordon encore tendu que coupe le segment a-b (gaine de 13 cm, un peu élargie comme les cibles).
 function toucher(a,b,max=1){
  if(!powered)return null;
  let best=null;const d=[b.x-a.x,b.y-a.y,b.z-a.z],dd=d[0]*d[0]+d[1]*d[1]+d[2]*d[2];if(dd<1e-9)return null;
  for(const [id,pts] of RELAY_CABLES.entries()){
   if(cuts.has(id))continue;
   for(let i=0;i<pts.length-1;i++){
    const [p,q]=[pts[i],pts[i+1]],e=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],w=[a.x-p[0],a.y-p[1],a.z-p[2]];
    const ee=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],de=d[0]*e[0]+d[1]*e[1]+d[2]*e[2],dw=d[0]*w[0]+d[1]*w[1]+d[2]*w[2],ew=e[0]*w[0]+e[1]*w[1]+e[2]*w[2];
    const det=dd*ee-de*de;let t=det>1e-9?(de*ew-ee*dw)/det:0;t=Math.min(1,Math.max(0,t));
    const u=Math.min(1,Math.max(0,(ew+t*de)/ee));t=Math.min(1,Math.max(0,(u*de-dw)/dd));
    const gap=Math.hypot(w[0]+t*d[0]-u*e[0],w[1]+t*d[1]-u*e[1],w[2]+t*d[2]-u*e[2]);
    if(gap<.20&&t<=max&&(!best||t<best.t))best={t,cordon:id,surface:'metal'};
   }
  }
  return best;
 }
 parent.add(group);
 return {root:group,power,sever,toucher,update:sparks.update,stats:()=>({powered,cables:RELAY_CABLES.length,
  cutCount:cuts.size,cutChannels:[...cuts.keys()],sparks:sparks.stats().visible,
  sparksAt:sparks.stats().spots,originalTrim:!!oldRing})};
}
