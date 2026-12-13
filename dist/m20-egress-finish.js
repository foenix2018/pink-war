import {strataNoise} from './campaign-massif-sculpt.js?v=cretes-1';

// The bridge floor is the authored heightfield. Every layer follows that
// same surface and the final rows blend under the terrace slab.
export function makeEgressSurfacing(T,L,{compact=false,apron=false}={}){
 const link=L.BRIDGES.find(r=>r.id==='link-7'),x0=link.x;
 const geom=(lo,hi,first,last,nx,nz,bias)=>{
  const p=[],uv=[],colors=[],ix=[];
  for(let j=0;j<=nz;j++){
   const z=first+(last-first)*j/nz;
   for(let i=0;i<=nx;i++){
    const u=lo+(hi-lo)*i/nx,x=x0+u;
    const a=strataNoise(x,z,11.4,524),b=strataNoise(x,z,3.8,151),c=strataNoise(x,z,20.2,724);
    const edge=Math.max(Math.abs(u)-5.8,0)*.31;
    const laneWear=Math.exp(-((u*.31+(c-.5)*.8)**2))*.095;
    const tint=.82+a*.15+b*.15+laneWear-edge;
    const seam=1-Math.min(1,Math.abs((z+73)/44));
    p.push(x,L.groundSample(x,z)+bias,z);
    uv.push(x*.36+(b-.5)*.105,-z*.36+(c-.5)*.25);
    colors.push(tint+.038*(c-.5),tint,tint+.035*(.42-b)*seam);
    if(apron){const fade=1-j/nz;colors.push(fade*fade*(3-2*fade));}
    if(i&&j){const k=p.length/3-1;ix.push(k-nx-2,k-nx-1,k,k-nx-2,k,k-1);}
   }
  }
  const g=new T.BufferGeometry();
  for(const [name,data,size] of [['position',p,3],['uv',uv,2],['color',colors,apron?4:3]])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
  g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();return g;
 };
 return apron?geom(-6.87,6.87,-105,-114,compact?10:16,12,.051):geom(-6.87,6.87,-64,-105,compact?10:16,compact?41:63,.049);
}

export function egressFloorHardware(L){
 const l=L.BRIDGES.find(r=>r.id==='link-7'),items=[];
 const add=(u,z,w,d,m,top=.063)=>items.push({x:l.x+u,z,w,d,m,top});
 // Uneven repair joints and two discreet runoff gutters. Not a tile grid.
 for(const [z,u,span] of [[-67.8,0,13.4],[-74.12,0,11.95],[-87.6,-2.14,8.5],[-97.7,2.18,8.35],[-105.55,0,13.4]]){
  add(u,z,span,.034,'dark',.056);
 }
 for(const s of [-1,1]){
  const u=s*(s>0?5.76:6.02);
  add(u,-88,.105,36,'dark',.058);
  for(const z of [-71.25,-80.4,-92.65,-104.5]){
   add(u,z,.32,1.05,'steel');
   for(let i=0;i<8;i++)add(u,z-.423+i*.12,.224,.042,'rubber',.066);
  }
  for(const [z,d] of [[-68.28,5.3],[-81.85,13.2],[-95.98,12.58],[-105.60,3.98]])add(s*2.71,z,.085,d,'ivory',.054);
  for(const [z,d] of [[-81.65,1.55],[-99.2,2.40]])add(s*4.82,z,.065,d,'paint',.056);
 }
 return items;
}

export function renderEgressUnderCanopy(L,{box,beam,light}){
 const l=L.BRIDGES.find(r=>r.id==='link-7');
 const posts=L.STRUCTURE_POSTS.filter(p=>p.id.startsWith('post-link-7-')&&p.x<l.x).sort((a,b)=>a.z-b.z);
 if(!posts.length)return [];
 const fixtures=[];
 for(const a of posts){
  const y=a.y+a.h-.32;
  // Inspection lamps hug the connector's existing canopy posts, facing
  // inward/downward. The pipe follows the eaves and terminates on each end post.
  box(a.x+.37,y,a.z,.38,.26,.54,'dark');
  box(a.x+.52,y-.143,a.z,.27,.030,.41,'egressLens');
  for(const z of [-.203,.203])box(a.x+.51,y-.136,a.z+z,.287,.045,.045,'steel');
  const lamp=light(a.x+.81,y-.50,a.z,0xffcb8b,52,10.5);
  fixtures.push(lamp);
 }
 const first=posts[0],last=posts.at(-1),x=first.x+.13,y=first.y+first.h-.55;
 for(let i=1;i<posts.length;i++){
  const a=posts[i-1],b=posts[i];
  for(const j of [0,1])beam([x,y-j*.135,a.z],[x,y-j*.135,b.z],j?.060:.09,j?'dark':'copper','cyl');
 }
 for(const a of [first,last]){
  const b=a.y+.36;
  beam([x,y,a.z],[x,b,a.z],.09,'copper','cyl');
  for(const h of [b+.45,b+2.35,b+4.05])box(x,h,a.z,.182,.067,.145,'dark');
 }
 return fixtures;
}
