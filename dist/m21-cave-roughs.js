import {CAVE_ROCK_DATA} from './m21-cave-rock-data.js?v=1';
const rand=n=>{let h=Math.imul(n+277,374761393);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;};
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const large=[
 [63.92,-1,.87,.94,1.14,1],[65.1,1,.95,1.20,.95,0],[66.94,-1,1.14,1.32,1.70,3],
 [68.85,1,1.21,1.01,1.61,4],[70.7,-1,1.27,1.33,1.55,0],[72.55,1,1.16,1.52,1.47,1],
 [74.60,-1,.95,.94,1.48,2],[75.54,1,1.28,1.29,1.90,3],[77.55,-1,1.26,1.57,1.92,1],
 [79.10,1,1.30,1.10,1.62,4],[80.64,-1,1.15,1.22,1.49,0],[82.27,1,1.16,1.41,1.55,1],
 [83.67,-1,1.40,1.69,1.90,4],[85.69,1,1.60,1.35,1.72,1],[87.32,-1,1.44,.95,1.47,2],
];
function authored(section){
 return large.map(([z,s,sx,sy,sz,k],i)=>{
  const [,x,y,w]=section(z);
  return {x:x+s*(w+.055+(i%3)*.035),y:y-.09,z,sx,sy,sz,k,s,i,yaw:(.22+rand(i*73))*(s<0?1:-1),solid:true};
 });
}
export function caveRockSolids(section){
 return authored(section).filter(a=>a.sy>.89).map(a=>{
  const radius=Math.min(.57,a.sx*.42),x=a.x-a.s*.087;
  return {kind:'grotte-rocher',shape:'disc',x,z:a.z,y:a.y,baseY:a.y,hx:radius,hz:radius,height:a.sy*.83,surface:'stone'};
 });
}
const buffer=()=>({p:[],uv:[],c:[],i:[]});
function emit(g,p,u,v,c){const i=g.p.length/3;g.p.push(...p);g.uv.push(u,v);g.c.push(...c);return i;}
function makeMesh(T,data,mat,name,alpha=false){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(data.p,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(data.uv,2));
 g.setAttribute('color',new T.Float32BufferAttribute(data.c,alpha?4:3));
 if(data.i.length)g.setIndex(data.i);g.computeVertexNormals();g.computeBoundingSphere();
 const o=new T.Mesh(g,mat);o.name=name;return o;
}
function makeSandMap(T){
 const N=64,data=new Uint8Array(N*N*4),TAU=Math.PI*2;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const u=i/N,v=j/N,grain=rand(i*199+j*941);
  const a=3*v+.50*Math.sin(u*TAU)+.31*Math.sin((u-v)*TAU)+.13*Math.sin((2*u+v)*TAU);
  const ripple=Math.cos(a*TAU)*9+Math.cos((u-v*2)*TAU)*5;
  const n=201+grain*35-17+ripple+(grain>.984?14:0),p=(j*N+i)*4;
  data.set([n+15,n-3,n-26,255],p);
 }
 const t=new T.DataTexture(data,N,N,T.RGBAFormat);
 t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
 t.generateMipmaps=true;t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;t.name='Sable déplacé par le vent';
 return t;
}
export function buildCaveRoughs(T,group,{section,stone,light,low=false,rockMaterial=null}){
 const sets=authored(section),rocks=buffer(),sand=buffer(),salt=low?13:24;
 // Detached fragments interlock with the much larger slabs at ground level.
 const rows=sets.slice();
 for(let i=0;i<salt;i++){
  const a=sets[(i*7)%sets.length],r=.17+rand(810+i*91)*.38,z=clamp(a.z+(rand(i*173)-.38)*1.13,63.15,88.18);
  const [,x,y,w]=section(z);
  rows.push({x:x+a.s*(w-.38-rand(i*971)*.66),y:y-.03,z,sx:r*1.12,sy:r*(.48+rand(i*2+78)),sz:r*(1.1+rand(i*361)),
   k:i%2?2:3,s:a.s,i:200+i,yaw:rand(i*51)*Math.PI*2,solid:false});
 }
 for(const parent of sets.filter((_,i)=>i>=2&&i%2===0&&(!low||i%4===0))){
  const a=parent,z=clamp(a.z+.27+rand(a.i*73)*.60,63.2,86.8),[,cx,y,w]=section(z);
  rows.push({x:cx+a.s*(w+.21),y:y+.42+(a.i%4)*.21,z,sx:a.sx*.82,sy:a.sy*.58,sz:a.sz*.91,
   k:(a.k+2)%5,s:a.s,i:400+a.i,yaw:a.yaw+.45,solid:false});
 }
 for(const a of rows){
  const data=CAVE_ROCK_DATA[low?(a.solid?(a.k+2)%4:3):a.k],c=Math.cos(a.yaw),s=Math.sin(a.yaw),lum=light(a.z);
  const tilt=(rand(a.i*691+7)-.38)*.43,ct=Math.cos(tilt),st=Math.sin(tilt);
  const world=data.v.map(([x,y,z])=>{
   const X=x*a.sx*ct-y*a.sy*st,Y=x*a.sx*st+y*a.sy*ct;
   return [a.x+X*c-z*a.sz*s,a.y+Y,a.z+X*s+z*a.sz*c];
  });
  for(const [j,face] of data.f.entries()){
   const [P,Q,R]=face.map(i=>world[i]),uv=[];
   const u=Q.map((q,i)=>q-P[i]),v=R.map((r,i)=>r-P[i]);
   let nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0],len=Math.hypot(nx,ny,nz)||1;
   [nx,ny,nz]=[nx/len,ny/len,nz/len];
   if(nx*((P[0]+Q[0]+R[0])/3-a.x)+ny*((P[1]+Q[1]+R[1])/3-a.y-a.sy*.36)+nz*((P[2]+Q[2]+R[2])/3-a.z)<0)
    [nx,ny,nz]=[-nx,-ny,-nz];
   const illumination=.52+.67*Math.max(0,.40*nx+.66*ny+.52*nz);
   const variation=illumination*(.72+.29*rand(a.i*591+j*211)+.19*rand(a.i*443));
   const rim=P[1]-a.y<a.sy*.21?.78:1;
   const tone=[lerp(.161,.89,lum),lerp(.170,.78,lum),lerp(.184,.65,lum)].map(x=>x*variation*rim);
   for(const p of [P,Q,R]){
    const xx=Math.abs(nx),yy=Math.abs(ny),zz=Math.abs(nz);
    // Dominant-face geologic projection: no side projects to a near-zero-width strip.
    const U=(yy>=xx&&yy>=zz?p[0]:xx>zz?p[2]:p[0])*.94;
    const V=(yy>=xx&&yy>=zz?p[2]:p[1])*.86+.11*Math.sin(p[0]*2.1+p[2]*1.4);
    uv.push(emit(rocks,p,U,V,tone));
   }
   rocks.i.push(...uv);
  }
 }
 // Sand drifts hug the downwind face of each outcrop. The taper is actual mesh height and alpha.
 const banks=sets.filter((_,i)=>!low||i%4!==1),bounds=[];
 for(const a of banks){
  const z=clamp(a.z+.34+rand(a.i*37)*.56,63.1,88.2),[,x,y,w]=section(z);
  const cx=x+a.s*(w-.61),rx=.56+rand(a.i*811)*.43,rz=.84+rand(a.i*349)*.80;
  const h=.025+rand(a.i*569)*.061,brightness=light(z),N=low?8:13;
  const hue=[lerp(.152,.91,brightness),lerp(.109,.72,brightness),lerp(.067,.45,brightness)];
  bounds.push({x:cx,z,rx:rx*.74,rz:rz*.77,y});
  const put=(X,Z,H,color)=>{
   const [,baseX,Y,W]=section(clamp(Z,60.9,89));X=clamp(X,baseX-W-.04,baseX+W+.04);
   return emit(sand,[X,Y+H,Z],X*.54+.194*Math.sin(Z*.53),Z*.63,color);
  };
  const center=put(cx,z,h+.016,[...hue,.97]),inner=[],edge=[];
  for(let k=0;k<N;k++){
   const h0=Math.PI*2*k/N,L=.75+.2*Math.sin(h0*3+rand(a.i*711)*4)+.27*rand(k*719+a.i*37);
   const dx=Math.cos(h0)*rx*L,dz=Math.sin(h0)*rz*L;
   inner.push(put(cx+dx*.61,z+dz*.65,.015+h*.68,[...hue,.81]));
   edge.push(put(cx+dx,z+dz,.014,[...hue,.005]));
  }
  for(let k=0;k<N;k++){
   const next=(k+1)%N;
   sand.i.push(center,inner[next],inner[k],inner[k],inner[next],edge[k],inner[next],edge[next],edge[k]);
  }
 }
 const rockMat=rockMaterial??new T.MeshBasicMaterial({map:stone,vertexColors:true,side:T.DoubleSide});
 const sandMat=new T.MeshBasicMaterial({map:makeSandMap(T),vertexColors:true,transparent:true,depthWrite:false,alphaTest:.016,side:T.DoubleSide,
  polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 group.add(makeMesh(T,rocks,rockMat,'Volumes de grès · blocs ancrés et éclats'));
 const deposit=makeMesh(T,sand,sandMat,'Dépôts de sable · dérives au pied des roches',true);deposit.renderOrder=1;group.add(deposit);
 return {triangles:(rocks.i.length+sand.i.length)/3,rocks:rows.length,deposits:banks.length,solid:sets.length,
  sandUnder:(x,z,y)=>y>11.5&&bounds.some(b=>Math.abs(b.y-y)<.30&&((x-b.x)/b.rx)**2+((z-b.z)/b.rz)**2<1)};
}
