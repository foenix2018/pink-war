import { Assembly, bevelBox, limb, matrix } from './geo.js';
import { metricUvs } from './m19bis-front-materials.js';

export const bunkerEastWall=p=>p.id==='wall-3-1--1-e'||p.id==='wall-3-1-1-e';
export function bunkerApproachPlan(walls){
 const w=walls.filter(bunkerEastWall).sort((a,b)=>a.z-b.z);
 if(w.length!==2)return null;
 const [a,b]=w,low=a.z+a.d/2,high=b.z-b.d/2;
 return {x:a.x,y:a.y,z:(low+high)*.5,width:high-low,walls:w,ducts:[(low+high)*.5-9.08,(low+high)*.5+9.08]};
}
export const bunkerApproachSignal=(powered=false,released=false)=>released?'released':powered?'online':'isolated';

export function renderBunkerApproach(T,root,walls,mats,height,{compact=false,light}={}){
 const P=bunkerApproachPlan(walls);
 if(!P)return {stats:()=>({}),update(){},dispose(){}};
 const group=new T.Group();group.name='M18 / accès du bunker et prises d’air';root.add(group);
 const make=(color,roughness,metalness=.1)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const aged=make(0x838981,.86,.06),painted=make(0x536064,.72,.28),grateDark=make(0x2a3235,.75,.22),stainless=make(0x6a7375,.54,.42);
 const marker=make(0xd98b52,.45,.03);marker.emissive.setHex(0x995126);marker.emissiveIntensity=1.27;
 const own={aged,painted,grateDark,stainless,marker};
 const scale={aged:3.64,painted:2.72,concrete:3.18,apronFloor:3.08,grate:1.55};
 const batch=new Assembly();
 function add(k,g,transform=null){
  const m=own[k]??mats[k];
  if(scale[k]){const uv=metricUvs(g,transform,scale[k]);batch.add(uv,m,null,false);uv.dispose();}
  else batch.add(g,m,transform,false);
  g.dispose();
 }
 const box=(k,x,y,z,w,h,d,r=.02,rx=0)=>add(k,r?bevelBox(w,h,d,Math.min(r,Math.min(w,h,d)/3),1):new T.BoxGeometry(w,h,d),matrix([x,y,z],[0,0,rx]));
 const tube=(k,a,b,r)=>add(k,limb(a,b,r,r,compact?6:9));
 const {x,y,z}=P;
 let shoulderBays=0;
 for(const [i,t] of [-1,1].entries()){
   const q=z+t*5.45,vent=P.ducts[i];
   // No glazing in the bunker face: deep louvres and service access instead.
   box('aged',x+.326,y+4.12,z+t*11.54,.114,7.77,12.58,.037);
   for(const h of [.46,2.25,4.51,6.83])box('stainless',x+.388,y+h,z+t*11.54,.082,.062,12.26,.009);
   box('painted',x+.281,y+1.78,q,.57,3.54,.77,.081);
   box('aged',x+.276,y+3.99,q,.65,.79,.75,.066);
   for(const h of [.34,3.23])box('stainless',x+.597,y+h,q,.147,.283,.76,.054);
   const v1=y+3.987;
   box('painted',x+.443,v1,vent,.425,2.15,3.71,.095);
   box('grateDark',x+.693,v1,vent,.097,1.756,3.37,.056);
   for(let j=0;j<7;j++)box('stainless',x+.756,v1+(j-3)*.204,vent,.187,.076,3.14,.02,.22);
   for(const d of [-1,1]){
     box('painted',x+.761,v1,vent+d*1.52,.118,1.56,.082,.020);
     box('grateDark',x+.263,v1-1.11,vent+d*1.26,.51,.189,.241,.045);
   }
   const side=vent+t*2.99;
   // Small fused drainage duct and its actual fasteners run into a wall box.
   const run=[[x+.383,y+.876,side],[x+.502,y+1.065,side],[x+.532,y+2.737,side],
     [x+.530,y+3.04,side-t*.33],[x+.302,y+3.18,vent+t*1.86]];
   for(let j=1;j<run.length;j++)tube('stainless',run[j-1],run[j],.109);
   for(const h of [1.32,2.39])box('painted',x+.448,y+h,side,.245,.144,.338,.025);
   box('grateDark',x+.363,y+.59,side,.31,.89,.76,.052);
   box('stainless',x+.537,y+.77,side,.084,.257,.584,.049);
   box('painted',x+.577,y+1.44,q,.217,.27,.39,.042);
   box('marker',x+.699,y+1.48,q,.028,.098,.276,.021);
   const h=z+t*4.31;
   box('painted',x+.56,y+3.64,h,.31,.18,.594,.051);
   box('warm',x+.644,y+3.547,h,.144,.033,.43,.014);
   light(x+.96,y+3.18,h,0xffe6c6,41,11);
 }
 // The new canopy and beam wrap the existing route without narrowing its aperture.
 box('aged',x+.224,y+6.11,z,.58,3.76,10.36,.108);
 box('painted',x+.63,y+4.42,z,.594,.58,10.33,.095);
 box('stainless',x+.93,y+4.205,z,.076,.107,10.22,.025);
 box('aged',x+.332,y+4.90,z,.356,.58,10.30,.073);
 for(const d of [-1,1]){
  box('painted',x+.523,y+4.91,z+d*4.85,.19,.56,.317,.029);
  tube('stainless',[x+.653,y+4.97,z+d*4.85],[x+.697,y+4.97,z+d*4.85],.053);
 }
 for(let j=0;j<6;j++){
   const zz=z+(j-2.5)*1.579;
   box('painted',x+.577,y+5.25,zz,.197,.475,1.388,.054);
 }
 // The concrete forecourt joins the road; these are low flush service plates.
 for(const s of [-1,1]){
   const zz=z+s*3.395;
   for(let j=0;j<7;j++){
    const xx=x+2.23+j*3.39,b=height(xx,zz);
    box('apronFloor',xx,b+.023,zz,3.343,.078,1.17,0);
    if(j%2===0){
     box('grateDark',xx,b+.068,zz,.77,.027,.46,.014);
     for(const a of [-1,0,1])box('grate',xx+a*.174,b+.085,zz,.062,.015,.382,0);
    }
    shoulderBays++;
   }
 }
 for(let j=0;j<4;j++)box('apronFloor',x+1.28,height(x+1.28,z)+.032,z+(j-1.5)*1.22,2.41,.085,1.193,.010);
 batch.build(group);for(const q of batch.items)q.geometry.dispose();batch.items.length=0;
 let signal='isolated';
 function update(power,released){
  const next=bunkerApproachSignal(power,released);
  if(next===signal)return;
  signal=next;
  marker.emissive.setHex(next==='released'?0x71a683:next==='online'?0x4eaade:0x995126);
  marker.color.setHex(next==='released'?0x98c6a9:next==='online'?0x80caff:0xd98b52);
 }
 function fitMaps(){
  if(!mats.concrete.normalMap)return;
  aged.normalMap=mats.concrete.normalMap;aged.normalScale.setScalar(compact?.24:.32);aged.needsUpdate=true;
 }
 return {fitMaps,update,stats:()=>({vents:P.ducts.length,opening:P.width,shoulderBays,signal,batches:batch.meshes.length,
    triangles:batch.meshes.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0)}),
  dispose(){group.removeFromParent();for(const m of batch.meshes)m.geometry.dispose();for(const m of Object.values(own))m.dispose();}};
}
