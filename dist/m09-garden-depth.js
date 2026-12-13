import {gardenLeafGeometry,gardenLeafMaps,gardenTwigGeometry} from './m09-leaf-surface.js';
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
 const foliage=gardenLeafMaps(T,{low}),living={side:T.DoubleSide,map:foliage.map,normalMap:foliage.normalMap,roughness:.71};
 const leaf=mat(0x567d58,living),sprig=mat(0x7d995b,living),stem=mat(0x566242,{side:T.DoubleSide});
 const up=new T.Vector3(0,1,0), rnd=rngFrom(14508),plan=plannedHangingGardens({low});
 const box=(m,x,y,z,w,h,d,yaw=0)=>add(m,new T.BoxGeometry(w,h,d).rotateY(yaw).translate(x,y,z));
 const col=(m,x,y,z,r,h,r0=r)=>add(m,new T.CylinderGeometry(r,r0,h,low?7:10).translate(x,y,z));
 function pipe(m,a,b,r1,r2=r1){
  const A=new T.Vector3(...a),d=new T.Vector3(...b).sub(A),C=A.clone().addScaledVector(d,.5);
  add(m,new T.CylinderGeometry(r2,r1,d.length(),low?5:7).applyQuaternion(new T.Quaternion().setFromUnitVectors(up,d.normalize())).translate(C.x,C.y,C.z));
 }
 function tuft(m,x,y,z,w,h,d,a){
  const start=[x,y-h*.28,z];
  const count=low?2:4;
  for(let j=0;j<count;j++){
   const yaw=a+j*2.39996,r=.72+.21*Math.sin(a+j*1.3);
   add(m,gardenLeafGeometry(T,start,[x+Math.cos(yaw)*w*r,y+h*(.62+j*.04),z+Math.sin(yaw)*d*r],w*(.18+.037*j),{low,species:j%2?'heart':'lance',roll:Math.sin(yaw),phase:r}));
  }
 }

 let creepers=0, seals=0, planterFeeds=0, shades=0;
 let understory=0;
 const domes=DATA.platforms.filter(p=>p.id==='research'||p.id==='pavilion');
 function groundFern(x,y,z,scale,phase){
  for(let f=0;f<(low?3:5);f++){
   const yaw=phase+f*2.39996,u=Math.cos(yaw),v=Math.sin(yaw);
   const length=.42*scale,height=.28*scale;
   let from=[x,y,z];
   for(let j=1;j<=3;j++){
    const t=j/3,n=[x+u*length*t,y+height*Math.sin(t*2.24),z+v*length*t];
    add(stem,gardenTwigGeometry(T,from,n,.007*scale,.004*scale));from=n;
    for(const side of [-1,1]){
     const w=(.145-.024*j)*scale;
     add(f%2===0?leaf:sprig,gardenLeafGeometry(T,n,[n[0]-v*w*side+u*w*.47,n[1]+w*.22,n[2]+u*w*side+v*w*.47],w*.26,{low,species:'lance',roll:side*.25,phase}));
    }
   }
  }
 }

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
   let last=[xx,y+.28,zz];creepers++;
   const n=low?4:6,phase=rnd()*TAU;
   for(let j=1;j<=n;j++){
    const u=j/n;
    const px=xx+c*bend*u-s*Math.sin(phase+u*5.2)*.24*u;
    const pz=zz+s*bend*u+c*Math.sin(phase+u*5.2)*.24*u;
    const sy=y+.26-(drop+.26)*u;
    const node=[px,sy,pz];add(stem,gardenTwigGeometry(T,last,node,.026*(1-u*.62),.022*(1-u*.62)));last=node;
    const yaw=a+phase+j*2.39996,r=(.38+rnd()*.32)*(1-.36*u);
    const tip=[px+Math.cos(yaw)*r,sy-.16-r*.21,pz+Math.sin(yaw)*r];
    add(j%3===0?sprig:leaf,gardenLeafGeometry(T,node,tip,r*.32,{low,species:j%2?'heart':'lance',roll:Math.sin(yaw),phase:u}));
   }
  }
 }
 // Drip lines hugging the taper of the original Blender planters. Parts stay
 // inside the visible stone rim. Keep every circulation gap free.
 for(const p of DATA.colliders.filter(o=>o.kind==='jardinière')){
  const r=p.hx/.8;
  if(domes.some(o=>o.y===p.y&&Math.hypot(p.x-o.x,p.z-o.z)<o.r)){
   const n=low?5:8;
   for(let j=0;j<n;j++){
    const a=j*TAU/n+Math.sin(p.z)*.73+j*.087,rr=r*(.45+.06*Math.sin(j*3.1+p.x));
    const x=p.x+Math.cos(a)*rr,z=p.z+Math.sin(a)*rr,y=p.y+1.037;
    const size=Math.min(1.02,r*.61)*(.72+.27*Math.max(0,Math.sin(j*4.3+p.z)));
    if(j%3===0)groundFern(x,y,z,size,a);
    else tuft(j%2?sprig:leaf,x,y+.10*size,z,.42*size,.33*size,.36*size,a);
    understory++;
   }
  }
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
    tuft(j%3===0?sprig:leaf,x+c*q,y+off+1.4,z+s*q,1.4+rnd(),1.0+rnd()*1.7,1.45,a);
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
   if(j%2===0)tuft(leaf,px,y+.08,pz,1.36,1.48,1.62,a);
  }
 }
 const elements=Array.from(bin.values()).reduce((n,s)=>n+s.length,0);
 // Preserve both green tones in one mobile batch via vertex colour.
 if(low){
  const packed=[];
  for(const m of [leaf,sprig]){
   for(const g of bin.get(m)||[]){
    const data=new Float32Array(g.attributes.position.count*3);
    for(let i=0;i<data.length;i+=3){data[i]=m.color.r;data[i+1]=m.color.g;data[i+2]=m.color.b;}
    packed.push({g,data});
   }
   bin.delete(m);
  }
  const total=packed.reduce((n,{g})=>n+(g.index?.count??g.attributes.position.count),0);
  const colours=new Float32Array(total*3);let offset=0;
  for(const {g,data} of packed){
   const index=g.index?.array;
   if(index)for(const i of index){colours.set(data.subarray(i*3,i*3+3),offset);offset+=3;}
   else{colours.set(data,offset);offset+=data.length;}
  }
  const merged=merge(packed.map(({g})=>g));merged.setAttribute('color',new T.BufferAttribute(colours,3));
  leaf.color.setHex(0xffffff);leaf.vertexColors=true;
  bin.set(leaf,[merged]);for(const {g} of packed)g.dispose();
 }
 const meshes=[];let triangles=0;
 for(const [m,source] of bin){
  const g=source.length===1&&source[0].hasAttribute('color')?source[0]:merge(source),mesh=new T.Mesh(g,m);mesh.name='Jardins / sous-faces cultivées et tours d’eau';
  mesh.receiveShadow=false;mesh.userData.noWorldShadow=true;root.add(mesh);meshes.push(mesh);
  triangles+=g.attributes.position.count/3;source.forEach(s=>{if(s!==g)s.dispose();});
 }
 return {dispose(){for(const mesh of meshes){mesh.removeFromParent();mesh.geometry.dispose();}own.forEach(m=>m.dispose());foliage.dispose();},
  stats:()=>({troughs:plan.length,creepers,understory,towers:CULTURE_TOWERS.length,seals,planterFeeds,shades,elements,batches:meshes.length,triangles})};
}
