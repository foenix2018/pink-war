import {fordShoulderProfiles,fordTreadProfiles} from './m07-ford-shoulder-meshes.js?v=1';
// The two banks, staggered slate treads, and low washed gravel around them.
// The plateau of each tread is shared with the movement-height callback.
const raw=[
 [-28.43,4.52,.83,.66,-.19,.114],[-26.92,4.72,.69,.66,.28,.112],
 [-25.52,5.08,.72,.56,-.44,.095],[-24.03,5.47,.73,.60,.21,.103],
 [-22.61,5.51,.80,.62,-.20,.086],[-21.08,6.11,.75,.66,.37,.117],
 [-19.69,6.43,.68,.54,.24,.093],[-18.28,6.52,.72,.57,-.27,.104],
 [-16.95,7.00,.76,.62,.34,.111],[-15.46,7.37,.80,.69,-.23,.109],
];
export const N07_FORD_TREADS=Object.freeze(raw.map(([x,z,a,b,yaw,lift],i)=>Object.freeze({x,z,a,b,yaw,lift,seed:3197+i*127})));
// Broad-phase by metre along the ford. An ellipse is contained inside its
// largest radius, including when rotated; keep authoring order at boundaries.
const fordBins=Array.from({length:16},(_,i)=>{
 const from=i-30,to=from+1;
 return N07_FORD_TREADS.filter(p=>p.x+Math.max(p.a,p.b)>=from&&p.x-Math.max(p.a,p.b)<=to)
  .map(p=>({p,c:Math.cos(p.yaw),s:Math.sin(p.yaw)}));
});
const coarse=[
 [-29.36,3.54,.48,.36,.19],[-28.50,3.18,.34,.29,.12],[-28.29,5.39,.51,.39,.25],
 [-27.25,5.65,.53,.45,.16],[-26.95,3.86,.47,.29,.21],[-26.36,5.68,.37,.30,.15],
 [-16.76,8.05,.48,.35,.13],[-15.85,8.23,.51,.40,.22],[-15.62,6.18,.55,.31,.23],
 [-14.80,6.53,.39,.35,.14],[-14.64,8.21,.35,.30,.14],
];
const lerp=(a,b,t)=>a+(b-a)*t;
const clamp=t=>Math.max(0,Math.min(1,t));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const rnd=(s,i)=>{const a=(Math.imul(s+277,1242492871)^Math.imul(i+111,604666183))>>>0;return ((a^(a>>>11))>>>0)/4294967296;};
function topOf(p,bed,water){return Math.max(bed(p.x,p.z)+.058,water(p.x,p.z)+p.lift);}
export function fordStoneAt(x,z,base,ground,water){
 if(x<-29.6||x>-14.45||z<3.65||z>8.38)return base;
 let y=base;
 for(const {p,c,s} of fordBins[Math.floor(x)+30]){
  const dx=x-p.x,dz=z-p.z;
  const u=(dx*c+dz*s)/p.a,v=(-dx*s+dz*c)/p.b;
  if(u*u+v*v>.78)continue;
  const d=Math.hypot(u,v);
  if(d>.88)continue;
  const top=topOf(p,ground,water);
  // Align the centre to the exposed stone, then ease onto the shallow bed.
  y=Math.max(y,lerp(base,top,1-smooth(.53,.87,d)));
 }
 return y;
}
export function fordShorePath(x,z){
 if(x < -34.5 || x > -13.1)return false;
 const west=x<-27.1,east=x>-17.7;
 if(!west&&!east)return false;
 const axis=west?4.44+.27*(x+28.4):7.21+.215*(x+16.2);
 return Math.abs(z-axis)<.99;
}
export function buildM07Ford(T,scene,{terrain,water,material,low=false}){
 const p=[],col=[],uv=[],index=[],tops=[];
 const gray=new T.Color(0xc0c6c7),tan=new T.Color(0xc6beb0),damp=new T.Color(0x737e79),c=new T.Color();
 function slab(q,top,isFooting,variant,finish=null){
  const {x,z,a,b,yaw,seed}=q,first=p.length/3,cos=Math.cos(yaw),sin=Math.sin(yaw);
  const bottom=Math.min(terrain(x,z),terrain(x-a*.62,z),terrain(x+a*.62,z),terrain(x,z-b*.64),terrain(x,z+b*.64))-.094;
  const stone=finish??gray.clone().lerp(tan,(isFooting?.48:.12)+rnd(seed,4)*.41);
  const tile=isFooting?(1+seed%3):seed%4,offsetX=(tile%2)*.5,offsetY=(tile>>1)*.5;
  const twist=(rnd(seed,83)-.5)*1.30,ct=Math.cos(twist),st=Math.sin(twist);
  const [verts,faces]=(isFooting?fordShoulderProfiles:fordTreadProfiles)[variant%5];
  const level=water(x,z);
  for(const [j,[u,t,v]] of verts.entries()){
   const sx=u*a,sz=v*b,y=lerp(bottom,top,t),wx=x+sx*cos-sz*sin,wz=z+sx*sin+sz*cos;
   p.push(wx,y,wz);
   const lift=(y-top)*.98;
   uv.push(offsetX+.25+(u*ct-v*st)*.142,offsetY+.25+(u*st+v*ct+lift)*.142);
   const soaked=1-smooth(level-.11,level+.066,y);
   c.copy(stone).lerp(damp,Math.max((1-t)*.33,soaked*.56)).multiplyScalar(.89+.14*rnd(seed,j+7));
   col.push(c.r,c.g,c.b);
  }
  for(const f of faces)for(const j of f)index.push(first+j);
  if(!isFooting)tops.push({x,z,top,bottom});
 }
 for(const [i,q] of N07_FORD_TREADS.entries())slab(q,topOf(q,terrain,water),false,i);
 coarse.forEach(([x,z,a,b,h],i)=>{
  slab({x,z,a,b,yaw:(rnd(i+933,6)-.5)*1.76,seed:i*51+4704},terrain(x,z)+h,true,i);
 });
 // Continue the slate along each bank, aligned with the water rather than
 // framing the approach symmetrically. Keep all ornaments off the tread line.
 const toes=[
  [-28.61,3.54,.41,.29,.082],[-28.39,3.07,.62,.20,.112],[-27.90,2.77,.71,.24,.13],
  [-27.83,6.34,.66,.28,.117],[-27.29,6.77,.47,.23,.093],
  [-16.95,6.02,.37,.22,.077],[-16.29,5.63,.65,.29,.107],[-15.72,5.27,.53,.25,.082],
  [-16.84,8.48,.46,.24,.080],[-16.05,8.72,.53,.29,.107],[-15.43,8.95,.49,.21,.113],
 ];
 const shoreColor=new T.Color(0x9ca49a);
 toes.forEach(([x,z,a,b,h],i)=>slab({x,z,a,b,yaw:.33+(rnd(i+72,2)-.5)*.8,seed:2714+i*43},terrain(x,z)+h,true,i,shoreColor));
 // Three fans of worn gravel: mixed sizes, clustered rather than scattered
 // across the navigable stones. Bottom rims disappear into the alluvial bed.
 const fans=[[-30.07,5.43,.81,.39],[-28.58,2.53,.85,.58],[-15.0,8.85,.89,.49]];
 const talus=new T.Color(0xa6a49a);
 fans.forEach(([ox,oz,w,h],j)=>{
  for(let i=0;i<(low?14:22);i++){
   const k=503+j*79+i*19,a=rnd(k,2)*Math.PI*2,r=Math.sqrt(rnd(k,3));
   const x=ox+Math.cos(a)*r*w,z=oz+Math.sin(a)*r*h,s=.052+rnd(k,1)*.126,level=terrain(x,z);
   const from=p.length/3, sides=5;
   for(let layer=0;layer<2;layer++)for(let v=0;v<sides;v++){
    const th=v*Math.PI*2/sides+a,rr=s*(.76+.35*rnd(k,v+5))*(layer?.59:1);
    p.push(x+Math.cos(th)*rr,level+(layer?s*(.36+.19*rnd(k,v+9)):-.022),z+Math.sin(th)*rr*.68);
    c.copy(talus).lerp(damp,layer?.12:.35).multiplyScalar(.78+.36*rnd(k,v));col.push(c.r,c.g,c.b);
    uv.push(.25+Math.cos(th)*rr*.9,.25+Math.sin(th)*rr*.9);
   }
   for(let v=0;v<sides;v++){const a=from+v,b=from+(v+1)%sides;index.push(a,a+sides,b,b,a+sides,b+sides);}
   for(let v=1;v<sides-1;v++)index.push(from+sides,from+sides+v+1,from+sides+v);
  }
 });
 const g=new T.BufferGeometry();
 for(const [name,data,size] of [['position',p,3],['color',col,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
 g.setIndex(index);g.computeVertexNormals();
 const mesh=new T.Mesh(g,material);mesh.name='Gué · dalles de schiste et éboulis des deux rives';mesh.receiveShadow=true;scene.add(mesh);
 return {mesh,tops,stats:{stones:tops.length,shoulders:coarse.length,batches:1,trimStones:toes.length,gravel:fans.length*(low?14:22),triangles:index.length/3}};
}

// Atlas variants authored for polished river stone only; this deliberately
// does not use the cliff / angular boulder scan shared by the forest.
export function createM07FordFinish(T,{low=false,loader=new T.TextureLoader()}={}){
 const material=new T.MeshStandardMaterial({name:'Gué · schiste roulé et poli par l’eau',vertexColors:true,
  roughness:low?.73:.97,metalness:0,envMapIntensity:.30,...(low?{}:{normalScale:new T.Vector2(.30,.30)})});
 const tiles=[['map','schiste-roule',true],...(!low?[
  ['normalMap','schiste-roule-normal',false],['roughnessMap','schiste-roule-rugosite',false]
 ]:[])];
 const ready=Promise.all(tiles.map(([channel,file,srgb])=>new Promise(resolve=>{
  loader.load('./assets/m07-ford-slate/'+file+'.webp',map=>{
   map.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;map.anisotropy=low?3:6;
   material[channel]=map;material.needsUpdate=true;resolve(true);
  },undefined,()=>resolve(false));
 })));
 return {material,ready};
}
