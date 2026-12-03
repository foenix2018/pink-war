import {merge} from './geo.js';
import {DATA,linkEnds} from './m09-layout.js?v=m09-sols-v1';

export const GARDEN_PHOTO_SKY='./assets/cc0-m09-env/jardins-brume.webp';
export const CULTURE_TOWERS=Object.freeze([
  [-148,-120,16,10],[-156,-2,7,9],[151,-125,32,12],[166,17,28,11],[140,116,17,12],
].map(([x,z,y,r])=>Object.freeze({x,z,y,r})));
const TAU=Math.PI*2;
const rngFrom=n=>()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
const circularDistance=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));

export function plannedHangingGardens({low=false}={}){
 const planned=[];
 for(const p of DATA.platforms){
  const lanes=DATA.links.flatMap(l=>{
   if(l.a!==p.id&&l.b!==p.id)return [];
   const [a,b]=linkEnds(l),point=l.a===p.id?b:a;
   return [{a:Math.atan2(point.z-p.z,point.x-p.x),width:l.width||5}];
  });
  const n=Math.min(low?12:18,Math.max(4,Math.round(p.r/(low?2.36:1.75))));
  const angle0=DATA.platforms.indexOf(p)*.89;
  for(let i=0;i<n;i++){
   const a=angle0+i/n*TAU,c=Math.cos(a),s=Math.sin(a);
   if(lanes.some(l=>circularDistance(a,l.a)<.12+Math.atan2(l.width+2,p.r)))continue;
   const x=p.x+(p.r-.16)*c,z=p.z+(p.r-.16)*s,y=p.y-3.1;
   if(DATA.plan.waterfalls.some(f=>y<=f.y+.8&&y>=f.bottom-1&&Math.hypot(x-f.x,z-f.z)<f.width*.59+2))continue;
   planned.push({platform:p.id,a,x,y,z,long:i%3===0,green:!['access','control','extraction'].includes(p.id)||i%2===0});
  }
 }
 return planned;
}

export function createHangingGardens(T,root,materials,{low=false}={}){
 const bin=new Map(),add=(m,g)=>{if(!bin.has(m))bin.set(m,[]);bin.get(m).push(g);};
 const own=[];
 const mat=(color,rest={})=>{const m=new T.MeshStandardMaterial({color,roughness:.88,...rest}); own.push(m);return m;};
 const rock=materials.get('wetstone'),dark=materials.get('steel'),brass=materials.get('bronze'), soil=materials.get('soil');
 const leaf=mat(0x567d58,{side:T.DoubleSide}),sprig=mat(0x7d995b,{side:T.DoubleSide});
 const up=new T.Vector3(0,1,0), rnd=rngFrom(14508),plan=plannedHangingGardens({low});
 const box=(m,x,y,z,w,h,d,yaw=0)=>add(m,new T.BoxGeometry(w,h,d).rotateY(yaw).translate(x,y,z));
 const col=(m,x,y,z,r,h,r0=r)=>add(m,new T.CylinderGeometry(r,r0,h,low?7:10).translate(x,y,z));
 function pipe(m,a,b,r1,r2=r1){
  const A=new T.Vector3(...a),d=new T.Vector3(...b).sub(A),C=A.clone().addScaledVector(d,.5);
  add(m,new T.CylinderGeometry(r2,r1,d.length(),low?5:7).applyQuaternion(new T.Quaternion().setFromUnitVectors(up,d.normalize())).translate(C.x,C.y,C.z));
 }
 const ell=(m,x,y,z,w,h,d,a)=>add(m,new T.IcosahedronGeometry(1,0).scale(w,h,d).rotateY(a).translate(x,y,z));
 let creepers=0, seals=0, planterFeeds=0, shades=0;
 for(const {a,x,y,z,long,green} of plan){
  const c=Math.cos(a),s=Math.sin(a),yaw=-a, len=(long?2.7:1.62);
  // Radial saddle, oxidised spill trough and angled strut below the existing deck lip.
  box(dark,x-c*.40,y+.31,z-s*.40,1.19,.46,len,yaw);
  box(rock,x+c*.37,y+.04,z+s*.37,1.05,.60,len*.98,yaw);
  box(dark,x+c*.89,y+.29,z+s*.89,.13,.16,len*.98,yaw);
  pipe(dark,[x-c*.39,y-1.42,z-s*.39],[x+c*.79,y-.24,z+s*.79],.105,.075);
  if(!green){
   if(long)pipe(brass,[x+c*.62,y-.24,z+s*.62],[x+c*.62,y-1.65,z+s*.62],.12);
   continue;
  }
  box(soil,x+c*.37,y+.357,z+s*.37,.85,.038,len*.89,yaw);
  for(let k=0;k<(low?2:4);k++){
   const j=(k-(low?.5:1.5))*len*.23, xx=x+c*.83-s*j, zz=z+s*.83+c*j;
   const drop=.95+rnd()*(long?2.85:1.61),bend=.28+rnd()*.65;
   pipe(soil,[xx,y+.28,zz],[xx+c*bend,y-drop,zz+s*bend],.048,.025);creepers++;
   for(let j=0;j<(low?4:6);j++){
    const u=(j+.6)/(low?4:6),t=j%2===0?1:-1;
    const px=xx+c*bend*u-s*t*.29,pz=zz+s*bend*u+c*t*.29,sy=y+.26-(drop+.26)*u;
    ell(j%3===0?sprig:leaf,px,sy,pz,.19+rnd()*.13,.14+rnd()*.055,.23+rnd()*.15,a+j*.66);
   }
  }
 }
 // Drip lines hugging the taper of the original Blender planters. Parts stay
 // inside the visible stone rim. Keep every circulation gap free.
 for(const p of DATA.colliders.filter(o=>o.kind==='jardinière')){
  const r=p.hx/.8;
  const scallop=i=>(i+.5)*TAU/24;
  for(const a of [scallop(5),scallop(17)]){
   const c=Math.cos(a),s=Math.sin(a),cos=Math.cos(Math.PI/24);
   const from=(r*(1-.08*.27))*cos-.034;
   const to=(r*(1-.08*.89))*cos+.013;
   pipe(brass,[p.x+c*from,p.y+.27,p.z+s*from],[p.x+c*to,p.y+.89,p.z+s*to],.037,.041);
   box(dark,p.x+c*to,p.y+.90,p.z+s*to,.12,.10,.27,-a);
   planterFeeds++;
  }
 }
 // Small flashing plates follow the existing glazed wall segments; the
 // collider array has no entries for the authored doors, so those stay open.
 for(const [i,p] of DATA.colliders.filter(o=>o.kind==='verrière').entries()){
  if(low&&i%2)continue;
  const platform=DATA.platforms.find(t=>p.y===t.y&&Math.hypot(p.x-t.x,p.z-t.z)<t.r);
  if(!platform)continue;
  const a=Math.atan2(p.z-platform.z,p.x-platform.x), c=Math.cos(a),s=Math.sin(a);
  const w=Math.min(.57,Math.max(.18,Math.min(p.hx,p.hz)*1.12));
  box(brass,p.x-c*.018,p.y+.135,p.z-s*.018,.14,.27,w,-a);
  box(dark,p.x-c*.074,p.y+.25,p.z-s*.074,.058,.037,w*.62,-a);
  seals++;
 }
 // Retractable louvres fitted to the actual j=3..4 Blender glazing bays.
 // Leaves are raised on roof ribs, leaving the central view and doors open.
 for(const p of DATA.platforms.filter(x=>['research','pavilion'].includes(x.id))){
  const skyPoint=(u,v)=>{
   const a=u*Math.PI/16,b=v*TAU/22;
   return [p.x+p.r*.83*Math.cos(a)*Math.cos(b),p.y+p.r*.65*Math.sin(a)-.17,p.z-3+p.r*.70*Math.cos(a)*Math.sin(b)];
  };
  for(const band of [[0,2],[9,12],[19,21]]){
   for(let k=band[0];k<band[1];k++){
    const a=skyPoint(3.12,k+.15),b=skyPoint(3.12,k+.88);
    pipe(brass,a,b,.073,.073);
    for(let j=0;j<(low?3:5);j++){
     const t=3.24+j*(low?.18:.12),r=low?.088:.070;
     pipe(dark,skyPoint(t,k+.17),skyPoint(t,k+.87),r,r);
    }
    for(const f of [.18,.87])pipe(brass,skyPoint(3.10,k+f),skyPoint(3.91,k+f),.055,.052);
    shades++;
   }
  }
 }
 // Lower tiers rise out of the basin; the top is a rim of service decks and overgrowth.
 // These are actual 3D silhouettes, not unreachable landing circles in the playable area.
 for(const {x,z,y,r} of CULTURE_TOWERS){
  col(rock,x,(y-228)/2-4,z,r*.48,y+220,r*.66);
  for(const off of [-21,-13,-6]){
   const k=r*(off===-6?.97:off===-13?.84:.68);
   col(dark,x,y+off-.85,z,k,1.7,k*.83);
   col(rock,x,y+off+.25,z,k*1.01,.70,k);
   for(let j=0;j<(low?7:12);j++){
    const a=TAU*j/(low?7:12)+off*.12,c=Math.cos(a),s=Math.sin(a),q=k*.85;
    ell(j%3===0?sprig:leaf,x+c*q,y+off+1.4,z+s*q,1.4+rnd(),1.0+rnd()*1.7,1.45,a);
    if(off===-6)pipe(dark,[x+c*q,y-14,z+s*q],[x+c*k*.96,y-7,z+s*k*.96],.39,.31);
   }
  }
  col(rock,x,y-3.45,z,r*.67,3.8,r*.53);
  col(dark,x,y-1.53,z,r*.71,.51);
  // Broken open roof frame over the upper service deck.
  for(let j=0;j<5;j++){
   const a=j*TAU/6,b=a+TAU/6,px=x+Math.cos(a)*r*.60,pz=z+Math.sin(a)*r*.60;
   const qx=x+Math.cos(b)*r*.60,qz=z+Math.sin(b)*r*.60;
   pipe(dark,[px,y-1.25,pz],[px,y+2.55,pz],.34,.25);
   pipe(brass,[px,y+2.55,pz],[qx,y+2.55,qz],.19,.19);
   if(j%2===0)ell(leaf,px,y+.08,pz,1.36,1.48,1.62,a);
  }
 }
 const meshes=[];let elements=0,triangles=0;
 for(const [m,source] of bin){
  const g=merge(source),mesh=new T.Mesh(g,m);mesh.name='Jardins / sous-faces cultivées et tours d’eau';
  mesh.receiveShadow=false;mesh.userData.noWorldShadow=true;root.add(mesh);meshes.push(mesh);
  elements+=source.length;triangles+=g.attributes.position.count/3;source.forEach(s=>s.dispose());
 }
 return {dispose(){for(const mesh of meshes){mesh.removeFromParent();mesh.geometry.dispose();}own.forEach(m=>m.dispose());},
  stats:()=>({troughs:plan.length,creepers,towers:CULTURE_TOWERS.length,seals,planterFeeds,shades,elements,batches:meshes.length,triangles})};
}
