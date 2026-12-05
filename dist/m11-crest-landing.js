import {FLOORS,WALKWAY_CAPS} from './m11-layout.js?v=clearance-1';
import {M11_DAM_BOTTOM} from './m11-gorge-structure.js?v=clearance-2';

export const CREST_LANDING_INDEX=10;
export const WEST_LANDING_SUPPORT=Object.freeze({
 x:-43.02,z:-27.92,foot:M11_DAM_BOTTOM-2.7,head:23.53,
 footRx:1.75,footRz:1.52,headRx:.74,headRz:.68,
});
export const WEST_BEARINGS=Object.freeze([
 {x:-41.48,z:-28.28,width:.81,length:.73},
 {x:-40.54,z:-28.55,width:.71,length:.71},
].map(Object.freeze));

export function crestLandingOutline(){
 const deck=FLOORS.find(f=>f.id==='acces'),cap=WALKWAY_CAPS.find(t=>t.index===CREST_LANDING_INDEX);
 return {front:deck.z2,y:deck.height,faces:cap.faces};
}
function octagon(x,y,z,rx,rz){
 return [[-.61,-1],[.61,-1],[1,-.60],[1,.60],[.61,1],[-.61,1],[-1,.60],[-1,-.60]]
 .map(([u,v])=>[x+u*rx,y,z+v*rz]);
}
function skin(quad,a,b,material){
 for(let j=0;j<a.length;j++){
  const n=(j+1)%a.length;quad(a[j],b[j],b[n],a[n],material);
 }
}

export function buildM11CrestLanding(k,{low=false}={}){
 const {box,rod,quad,sector}=k,{front,y,faces}=crestLandingOutline();
 const p=WEST_LANDING_SUPPORT;
 sector('Accès crête / culée ouest du palier');
 const rings=[
  octagon(p.x-.55,p.foot,p.z-.16,p.footRx,p.footRz),
  octagon(p.x-.55,p.foot+2.0,p.z-.16,p.footRx,p.footRz),
  octagon(p.x-.42,-10.9,p.z-.07,p.footRx*.72,p.footRz*.72),
  octagon(p.x-.36,12.27,p.z-.03,p.headRx*1.05,p.headRz*1.05),
  octagon(p.x-.27,p.head-.77,p.z,p.headRx,p.headRz),
  octagon(p.x+.04,p.head,p.z,p.headRx*1.05,p.headRz*1.03),
 ];
 for(let i=1;i<rings.length;i++)skin(quad,rings[i-1],rings[i],i<3?'wetRock':'concrete');
 box([p.x+.12,23.64,p.z],[1.77,.27,1.52],'concrete');
 box([p.x+.63,23.84,-28.11],[2.25,.285,1.09],'steel');
 // Connections orient towards the real front of the terrace, not the valley.
 for(const b of WEST_BEARINGS){
  box([b.x,y-.57,b.z],[b.width,.28,b.length],'steel');
  box([b.x,y-.392,b.z],[b.width*.9,.09,b.length*.88],'rubber');
  box([b.x,24.04,front-.086],[b.width+.22,.86,.27],'steel');
  rod([b.x,23.99,front-.12],[b.x,y-.68,b.z],.12,'edge',.085);
  rod([b.x,23.72,front-.08],[b.x,y-.72,b.z],.11,'paint',.079);
  if(!low)for(const side of [-1,1])box([b.x+side*.27,24.18,front+.066],[.082,.091,.077],'edge');
 }
 for(const zz of [p.z-.35,p.z+.35]){
  rod([p.x+.58,22.30,zz],[p.x+1.55,23.78,zz-.095],.128,'steel',.084);
  box([p.x+.77,23.15,zz],[.11,.48,.156],'dark');
 }
 sector('Accès crête / rive maçonnée du palier');
 for(const [j,[,l,r]] of faces.entries()){
  const top=v=>[v[0],y-.026,v[2]],base=v=>[v[0],y-.80,v[2]];
  const q=[top(l),top(r),base(r),base(l)];
  quad(...q,'concrete');
  quad(...[...q].reverse(),'concrete');
  rod([l[0],y-.14,l[2]],[r[0],y-.14,r[2]],.063,'edge');
  if(j%3===0){
   rod([l[0],y-.22,l[2]],[l[0],y-.68,l[2]],.068,'steel');
   rod([l[0],y-.26,l[2]+.025],[l[0],y-.50,l[2]+.025],.032,'warm');
  }
 }
 // The curved rim meets the existing slab. A bearing shoe spans the
 // final few centimetres of the seam. No new surface above walk height.
 box([-41.57,y-.52,front+.018],[.34,.66,.29],'steel');
 box([-40.22,y-.09,front+.028],[2.84,.11,.21],'edge');
 // Inlaid directional strips continue across the actual terrace seam and
 // make the direction from the stair to the crest legible at eye height.
 for(let i=0;i<6;i++)for(const side of [-1,1]){
  const t=(i+.45)/6;
  const x=-39+3.46*t+side*1.03,z=-28-6.92*t+side*.514;
  box([x,y+.006,z],[.061,.012,.62],i<2?'gold':'line',-.463647609);
 }
 return {attached:true,faces:faces.length,westPier:1,bearings:WEST_BEARINGS.length};
}
