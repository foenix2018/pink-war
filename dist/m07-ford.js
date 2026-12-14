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
 for(const p of N07_FORD_TREADS){
  const c=Math.cos(p.yaw),s=Math.sin(p.yaw),dx=x-p.x,dz=z-p.z;
  const u=(dx*c+dz*s)/p.a,v=(-dx*s+dz*c)/p.b;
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
 function slab(q,top,isFooting){
  const {x,z,a,b,yaw,seed}=q,first=p.length/3,cos=Math.cos(yaw),sin=Math.sin(yaw);
  const corners=isFooting?6:8+(seed%3);
  const bottom=Math.min(terrain(x,z),terrain(x-a*.62,z),terrain(x+a*.62,z),terrain(x,z-b*.64),terrain(x,z+b*.64))-.094;
  const stone=gray.clone().lerp(tan,(isFooting?.48:.12)+rnd(seed,4)*.41);
  const tile=isFooting?(1+seed%3):seed%4,offsetX=(tile%2)*.5,offsetY=(tile>>1)*.5;
  const twist=(rnd(seed,83)-.5)*1.30,ct=Math.cos(twist),st=Math.sin(twist);
  const put=(sx,y,sz,l,h)=>{
   const wx=x+sx*cos-sz*sin,wz=z+sx*sin+sz*cos;
   p.push(wx,y,wz);
   const u=sx/a,v=sz/b,lift=(y-top)*.34;
   uv.push(offsetX+.25+(u*ct-v*st)*.142,offsetY+.25+(u*st+v*ct+lift)*.142);
   const soaked=1-smooth(water(x,z)-.07,water(x,z)+.065,y);
   c.copy(stone).lerp(damp,Math.max(h*.58,soaked*.56)).multiplyScalar(l);
   col.push(c.r,c.g,c.b);
  };
  for(let row=0;row<3;row++){
   for(let j=0;j<corners;j++){
    const t=(j+(rnd(seed,j+16)-.5)*.23)*2*Math.PI/corners;
    const r=[.91,1,.76][row]*(.88+.20*rnd(seed,j+28)),u=Math.cos(t)*a*r,v=Math.sin(t)*b*r;
    const y=[bottom,top-.090-rnd(seed,j+57)*.068,top-rnd(seed,j+57)*.026][row];
    put(u,y,v,.84+.20*rnd(seed,j+7),[.47,.35,.07][row]);
   }
  }
  put(a*.14,top,b*.11,1,.035);
  const center=first+3*corners,ring=first+2*corners;
  for(let j=0;j<corners;j++){
   const k=(j+1)%corners;
   for(let row=0;row<2;row++){
    const A=first+row*corners+j,B=first+row*corners+k,C=A+corners,D=B+corners;
    index.push(A,C,B,B,C,D);
   }
   index.push(center,ring+k,ring+j);
  }
  // Bank footings are partly buried gravel mounds, not new obstacles.
  if(!isFooting)tops.push({x,z,top,bottom});
 }
 for(const q of N07_FORD_TREADS)slab(q,topOf(q,terrain,water),false);
 coarse.forEach(([x,z,a,b,h],i)=>{
  slab({x,z,a,b,yaw:(rnd(i+933,6)-.5)*1.76,seed:i*51+4704},terrain(x,z)+h,true);
 });
 const g=new T.BufferGeometry();
 for(const [name,data,size] of [['position',p,3],['color',col,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
 g.setIndex(index);g.computeVertexNormals();
 const mesh=new T.Mesh(g,material);mesh.name='Gué · dalles de schiste et éboulis des deux rives';mesh.receiveShadow=true;scene.add(mesh);
 return {mesh,tops,stats:{stones:tops.length,shoulders:coarse.length,batches:1,triangles:index.length/3}};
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
