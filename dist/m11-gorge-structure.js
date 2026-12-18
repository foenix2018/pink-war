// The playable crest never changes. These structural volumes start below its slab;
// their contours frame the three existing spillways and the open ravine.
export const M11_SPILL_BAYS = Object.freeze([-22, -2, 30, 62, 94, 106]);
export const M11_DAM_BOTTOM=-20.21, M11_DAM_CROWN=24.28;
export function m11ArchSection(left,right,u,v) {
 const bow=4*Math.max(0,u*(1-u)), heel=(1-v)**1.72;
 const x=left+(right-left)*u, y=M11_DAM_BOTTOM+(M11_DAM_CROWN-M11_DAM_BOTTOM)*v;
 return [x,y,-38.9-3.65*bow*(.4+v*.6)+5.4*heel];
}
// Support cap follows a broad battered toe; the 45-degree chamfers catch the daylight.
export function m11ButtressProfile(v) {
 const foot=(1-v)**1.72;
 return { half:1.55+1.65*foot, front:-37.26+7.05*foot, back:-44.2-2.0*foot };
}
function sheet(T,cols,rows,point) {
 const p=[],uv=[],ix=[];
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const q=point(i/cols,j/rows);
  p.push(...q);uv.push((q[0]+q[2]*.32)/4,q[1]/4);
  if(i&&j){const n=j*(cols+1)+i,a=n-cols-2;ix.push(a,a+1,n,a,n,n-1);}
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(ix);g.computeVertexNormals();g.userData.keepMetricUV=true;return g;
}
export function buildM11GorgeStructure(T,k,{low=false}={}) {
 const {box,rod,quad,add,sector}=k;
 let surfaces=0;
 for(let i=1;i<M11_SPILL_BAYS.length;i++){
  const l=M11_SPILL_BAYS[i-1],r=M11_SPILL_BAYS[i];
  sector('Barrage / voûte '+i);
  add(sheet(T,low?12:24,low?9:18,(u,v)=>m11ArchSection(l,r,u,v)),'concrete');
  add(sheet(T,2,6,(u,v)=>m11ArchSection(l,r,1-u,v).map((a,j)=>j===2?-53.35:a)),'wetRock');
  const top=(u)=>m11ArchSection(l,r,u,1), sideA=top(0),sideB=top(1);
  quad([sideA[0],M11_DAM_CROWN,-53.35],[sideB[0],M11_DAM_CROWN,-53.35],
   [sideB[0],M11_DAM_CROWN,-38.8],[sideA[0],M11_DAM_CROWN,-38.8],'concrete');
  // Seams and vertical drainage traces follow the underlying curved face.
  for(const fraction of [.17,.83]){
   for(let j=1;j<=6;j++){
    const a=m11ArchSection(l,r,fraction,(j-1)/6),b=m11ArchSection(l,r,fraction,j/6);
    a[2]+=.08;b[2]+=.08;rod(a,b,.13,'wetRock');
   }
  }
  for(let j=1;j<=12;j++){
   const a=m11ArchSection(l,r,(j-1)/12,.925),b=m11ArchSection(l,r,j/12,.925);
   a[2]+=.17;b[2]+=.17;
   rod(a,b,.12,'steel');
   if(j%3!==0){
    a[1]-=.12;b[1]-=.12;a[2]+=.13;b[2]+=.13;
    rod(a,b,.048,i%2?'warm':'pink');
   }
  }
  surfaces++;
 }
 for(const [i,x] of M11_SPILL_BAYS.entries()){
  sector('Barrage / contrefort évasé '+i);
  const corners=[[-1,0],[-1,.70],[-.64,1],[.64,1],[1,.70],[1,0],[.65,-.10],[-.65,-.10]];
  function pt(index,v){
   const f=m11ButtressProfile(v),[u,d]=corners[index%corners.length];
   return [x+u*f.half,M11_DAM_BOTTOM+(M11_DAM_CROWN-M11_DAM_BOTTOM)*v,f.back+(f.front-f.back)*Math.max(0,d)];
  }
  for(let j=0;j<corners.length;j++){
   add(sheet(T,1,low?8:15,(u,v)=>{
    const a=pt(j,v),b=pt(j+1,v);return a.map((q,i)=>q+(b[i]-q)*u);
   }),j===2?'concrete':'wetRock');
  }
  const cap=pt(2,1);box([x,23.91,cap[2]-.65],[3.16,.52,3.8],'concrete');
  // The maintenance markers are recessed in the front chamfer, not in the air.
  for(const band of [0,1]){
   const a=pt(2,.69+band*.09),b=pt(2,.756+band*.09);
   a[0]+=.29;b[0]+=.29;a[2]+=.04;b[2]+=.04;
   rod(a,b,.14,'dark');a[2]+=.12;b[2]+=.12;rod(a,b,.064,'pink');
  }
 }
 return {arches:surfaces,buttresses:M11_SPILL_BAYS.length,crestY:M11_DAM_CROWN};
}

// Bearing beams follow the measured slope on their own cross-section.
// A horizontal cap, even with its centre below the road, can cut through
// the lower side of a steep flight.
export function m11BearingDeck(route,index,x,z){
 const [a,b]=route.slice(index,index+2),dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz);
 const lead=.76/len,t=Math.max(lead,Math.min(1-lead,((x-a[0])*dx+(z-a[2])*dz)/(len*len)));
 const at=(u,s,h)=>[a[0]+u*dx+s*dz/len,a[1]+u*(b[1]-a[1])+h,a[2]+u*dz-s*dx/len];
 return {centre:at(t,0,-.60),corners:[at(t-lead,2.43,-.29),at(t-lead,-2.43,-.29),at(t+lead,-2.43,-.29),at(t+lead,2.43,-.29)],at:t0=>at(t,t0,-.73)};
}
export function buildM11BridgePiers(k,{low=false,route}={}) {
 const {rod,box,quad,sector}=k;
 const piers=[[-87,1.05,36,1],[-76,5.25,37,1],[-68,7.05,29,2],[-57,11.0,1.5,5],[-45,11.17,-14,6],
  [-38,15.2,-22,7],[-37,22.0,-29,8]];
 for(const [i,[ox,oldTop,oz,index]] of piers.entries()){
  sector('Passerelles / pile en éventail '+i);
  const deck=route?m11BearingDeck(route,index,ox,oz):null;
  const [x,top,z]=deck?.centre??[ox,oldTop,oz],foot=[x,Math.min(top-7,-11+i*.5),z];
  for(const s of [-1,1]){
   const cap=deck?deck.at(s*1.49):[x+s*1.49,top,z], toe=[x+(cap[0]-x)*1.76,foot[1],z+(cap[2]-z)*1.76+.28];
   const p=[[cap[0]-.55,cap[1],cap[2]-.62],[cap[0]+.55,cap[1],cap[2]-.62],
     [cap[0]+.55,cap[1],cap[2]+.62],[cap[0]-.55,cap[1],cap[2]+.62]];
   const q=p.map(([px,_,pz])=>[toe[0]+(px-cap[0])*1.63,toe[1],toe[2]+(pz-cap[2])*1.37]);
   for(let j=0;j<4;j++)quad(q[j],p[j],p[(j+1)%4],q[(j+1)%4],j===2?'concrete':'wetRock');
  }
  if(deck){
   const h=deck.corners,l=h.map(([x,y,z])=>[x,y-.48,z]);
   quad(...h,'steel');quad(...[...l].reverse(),'rubber');
   for(let j=0;j<4;j++){const v=(j+1)%4;quad(h[j],l[j],l[v],h[v],'steel');}
  }else{
   box([x,top-.12,z],[4.88,.53,1.58],'steel');
   box([x,top-.54,z],[4.61,.12,1.47],'rubber');
  }
  if(!low)rod([x-1.6,top-3.4,z+.50],[x+1.6,top-3.4,z+.50],.11,'edge');
 }
 return piers.length;
}

export function buildM11RiverRocks(k){
 const {quad,sector}=k;
 const profiles=[[-17,-24,-15.0,12,7],[-28,-11,-16.3,15,8],[1,-10,-15.7,11,5],[29,-24,-14,10,7],[66,-22,-16,11,6],[91,-14,-13.1,16,8],[114,-31,-11,19,10],[120,-8,-16,12,7]];
 for(const [index,[x,z,y,w,d]] of profiles.entries()){
  sector('Gorge / affleurement '+index);
  const phase=index*2.39,N=8;
  const rings=[[-23,.99,0],[-19.1,1.08,-.09],[y-1.6,.68,.13],[y,.31,.16]];
  const pt=(j,i)=>{
   const [Y,r,p]=rings[j],f=(i+N)%N,a=phase+f*Math.PI*2/N,noise=1+.22*Math.sin(f*13.9+index)+.13*Math.cos(f*8.8-index);
   return [x+Math.cos(a)*w*.5*r*noise+p*w,Y+(j>1?Math.sin(a*2.5)*Math.min(1.0,d*.08):0),z+Math.sin(a)*d*.5*r*noise];
  };
  for(let i=0;i<N;i++){
   for(let j=1;j<rings.length;j++){
    const a=pt(j-1,i),b=pt(j-1,i+1),c=pt(j,i+1),d=pt(j,i);
    quad(b,a,d,c,j===1||i%4===0?'wetRock':'rock');
   }
   const a=pt(3,i),b=pt(3,i+1),c=[x+w*.15,y+.18,z];
   quad(a,c,b,[(b[0]+a[0])/2,(b[1]+a[1])/2,(b[2]+a[2])/2],'rock');
  }
 }
 return profiles.length;
}

export function createM11SpillMist(T,root,axes,{low=false}={}){
 const canvas=document.createElement('canvas');canvas.width=192;canvas.height=96;
 const ctx=canvas.getContext('2d');
 for(let i=0;i<32;i++){
  const t=(i+1)*2.39996,x=96+Math.cos(t)*(19+i*1.08),y=51+Math.sin(t)*(4+i*.44);
  const r=14+(i%7)*2.31;
  const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(239,247,249,.33)');
  g.addColorStop(.46,'rgba(223,237,245,.14)');g.addColorStop(1,'rgba(202,225,238,0)');
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const plumes=axes.flatMap((x,i)=>Array.from({length:low?3:5},(_,j)=>({x,j,phase:i*2.14+j*1.34,width:[18,28,21,29,25][j]})));
 const g=new T.PlaneGeometry(1,1);
 const material=new T.MeshBasicMaterial({map,opacity:low?.55:.52,transparent:true,depthWrite:false,toneMapped:false,
  fog:true,side:T.DoubleSide,forceSinglePass:true});
 const mesh=new T.InstancedMesh(g,material,plumes.length),pose=new T.Object3D();
 mesh.name='Brouillard de retombée · nappes regroupées';
 mesh.userData.noWorldShadow=true;mesh.frustumCulled=false;mesh.renderOrder=3;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(mesh);
 const tint=new T.Color();
 plumes.forEach(({j},i)=>mesh.setColorAt(i,tint.setHex(j%2?0xb7d2de:0xd9e6ef)));
 function update(t,camera){
  plumes.forEach(({x,j,phase,width},i)=>{
   const f=t*.18+phase;
   pose.position.set(x+(j-1)*3.9+Math.sin(f)*2.15,-15.4+j*3.1+Math.sin(f*.76)*.85,-31.6+j*2.65);
   if(camera)pose.quaternion.copy(camera.quaternion);
   pose.scale.set(width+Math.sin(f)*1.8,5.9+j*1.5,1);
   pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);
  });
  mesh.instanceMatrix.needsUpdate=true;
 }
 update(0,null);
 return {update,count:plumes.length,batches:1,dispose(){mesh.removeFromParent();mesh.dispose();g.dispose();material.dispose();map.dispose();}};

}
