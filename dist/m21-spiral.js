import {makeShotBeam} from './world-collision.js';
/** Les Sables muets: five landings on the enclosing walls. The core stays clear. */
export const SPIRAL=Object.freeze({x:0,z:46.02,half:1.15,turns:3,step:3.65,base:3.65,roof:19.1});
export const M21_LEVELS=Object.freeze(Array.from({length:5},(_,i)=>i*SPIRAL.step));
export const M21_TOP_DOOR=Object.freeze({x:0,z:61,side:'z',width:3.20,height:2.79,baseY:M21_LEVELS[4],style:'gate'});
// Starting over the west balcony, north first; the last lap finishes against the north wall.
const xy=[[-12.38,52.70],[-12.38,55.70],[-12.09,57.72],[-10.83,58.87],[-8.75,59.23],
 [8.78,59.23],[10.78,58.91],[12.15,57.71],[12.39,55.85],[12.39,36.37],
 [12.00,34.75],[10.64,33.73],[8.72,33.68],[-8.67,33.68],[-10.62,33.75],[-12.00,34.74],
 [-12.38,36.35],[-12.38,55.70],[-12.09,57.72],[-10.83,58.87],[-8.75,59.23],[0,59.23]];
const nodes=[];let total=0;
for(let i=0;i<xy.length;i++){
 const [x,z]=xy[i];if(i)total+=Math.hypot(x-xy[i-1][0],z-xy[i-1][1]);nodes.push({x,z,s:total});
}
const parts=nodes.slice(0,-1).map((a,i)=>{
 const b=nodes[i+1],len=b.s-a.s,dx=(b.x-a.x)/len,dz=(b.z-a.z)/len;
 return {a,b,len,dx,dz,x1:Math.min(a.x,b.x)-1.2,x2:Math.max(a.x,b.x)+1.2,z1:Math.min(a.z,b.z)-1.2,z2:Math.max(a.z,b.z)+1.2};
});
for(const [i,n] of nodes.entries()){
 const p=parts[Math.max(0,i-1)],q=parts[Math.min(parts.length-1,i)],x=-p.dz-q.dz,z=p.dx+q.dx,k=Math.max(.6,x*(-q.dz)+z*q.dx);
 n.mx=x/k;n.mz=z/k;
}
const mouth={x1:-13.49,x2:-10.16,z1:51.90,z2:54.70,y:M21_LEVELS[1]};
const exit={x1:-1.55,x2:1.55,z1:58.68,z2:61.23,y:M21_LEVELS[4]};
const plates=[mouth,exit],contained=(p,x,z)=>x>=p.x1&&x<=p.x2&&z>=p.z1&&z<=p.z2;
const yAt=u=>{
 const q=Math.max(0,Math.min(SPIRAL.turns,u)),row=Math.min(SPIRAL.turns-1,Math.floor(q));
 return SPIRAL.base+SPIRAL.step*(row+Math.max(0,Math.min(1,(q-row-.055)/.89)));
};
function along(s,offset=0){
 s=Math.max(0,Math.min(total,s));
 const p=parts.find(k=>s<=k.b.s+1e-8)??parts.at(-1),u=Math.max(0,Math.min(1,(s-p.a.s)/p.len));
 // Only miter the precise corner; interior sections stay a constant distance from the wall.
 const n=u<1e-6?p.a:u>1-1e-6?p.b:{mx:-p.dz,mz:p.dx};
 return {x:p.a.x+(p.b.x-p.a.x)*u+n.mx*offset,y:yAt(3*s/total),z:p.a.z+(p.b.z-p.a.z)*u+n.mz*offset};
}
export function m21SpiralPoint(turn,offset=0){return along(total*turn/SPIRAL.turns,offset);}
export const M21_SPIRAL_START=Object.freeze(m21SpiralPoint(0));
export const M21_SPIRAL_LANDINGS=Object.freeze(Array.from({length:4},(_,i)=>Object.freeze(m21SpiralPoint(i))));
export const M21_SPIRAL_WAYPOINTS=Object.freeze(nodes.map(({x,z,s})=>Object.freeze({x,z,y:yAt(3*s/total),u:3*s/total})));
export const M21_SPIRAL_EXIT_PATH=Object.freeze([[0,59.23],[0,60.12],[0,61.18]].map(Object.freeze));
// The collision support comes from the same deck triangles displayed in both
// quality profiles. A rectangular approximation overhung several mitered gaps.
const railBreaks=[0,2.52,total-1.54,total];
function deckCuts(turn){
 const a=turn*total/3,b=(turn+1)*total/3;
 const samples=[a,b,...nodes.map(n=>n.s),...railBreaks,a+(b-a)*.055,b-(b-a)*.055];
 const count=Math.ceil((b-a)/1.30);
 for(let i=1;i<count;i++)samples.push(a+(b-a)*i/count);
 return [...new Set(samples.filter(x=>x>=a&&x<=b).map(x=>Math.round(x*1e7)/1e7))].sort((a,b)=>a-b);
}
const decks=Array.from({length:3},(_,turn)=>{
 const c=deckCuts(turn),strips=[];
 for(let i=0;i<c.length-1;i++){
  const a=c[i],b=c[i+1];if(b-a<1e-8)continue;
  const half=SPIRAL.half;
  strips.push({a,b,A:along(a,half),B:along(a,-half),C:along(b,-half),D:along(b,half)});
 }
 return strips;
});
const grid=new Map(),cell=2.5;
const id=(x,z)=>Math.floor(x/cell)+':'+Math.floor(z/cell);
for(const {A,B,C,D} of decks.flat())for(const [a,b,c] of [[A,B,C],[A,C,D]]){
 const xmin=Math.min(a.x,b.x,c.x),xmax=Math.max(a.x,b.x,c.x),zmin=Math.min(a.z,b.z,c.z),zmax=Math.max(a.z,b.z,c.z);
 const ux=b.x-a.x,uz=b.z-a.z,vx=c.x-a.x,vz=c.z-a.z,det=ux*vz-uz*vx;
 if(Math.abs(det)<1e-10)continue;
 const tri={a,ux,uz,vx,vz,dy:b.y-a.y,ey:c.y-a.y,inv:1/det};
 for(let i=Math.floor(xmin/cell);i<=Math.floor(xmax/cell);i++)for(let j=Math.floor(zmin/cell);j<=Math.floor(zmax/cell);j++){
  const k=i+':'+j;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(tri);
 }
}
function visit(x,z,receive){
 const hits=grid.get(id(x,z));if(!hits)return;
 for(const {a,ux,uz,vx,vz,dy,ey,inv} of hits){
  const px=x-a.x,pz=z-a.z,u=(px*vz-pz*vx)*inv,v=(ux*pz-uz*px)*inv;
  if(u>=-1e-7&&v>=-1e-7&&u+v<=1.0000001)receive(a.y+u*dy+v*ey);
 }
}
export function m21SpiralFootprint(){
 return decks.flat().map(({A,B,C,D})=>[A,B,C,D].map(({x,y,z})=>({x,y,z})));
}
export function m21SpiralHeights(x,z){
 const h=plates.filter(a=>contained(a,x,z)).map(a=>a.y);visit(x,z,y=>h.push(y));
 return [...new Set(h)].sort((a,b)=>a-b);
}
export function m21SpiralFloor(x,z,max){
 const reach=max+.53;if(reach<SPIRAL.base)return 0;
 let y=0;
 for(const p of plates)if(p.y<=reach&&p.y>y&&contained(p,x,z))y=p.y;
 visit(x,z,h=>{if(h<=reach&&h>y)y=h;});return y;
}
export function nearSpiralDeck(x,z,feet,margin=.42){
 let near=plates.some(a=>contained(a,x,z)&&Math.abs(a.y-feet)<=margin);
 if(!near)visit(x,z,h=>{if(Math.abs(h-feet)<=margin)near=true;});
 return near;
}
export function m21SpiralRoof(x,z,feet,otherwise=Infinity){
 let ret=otherwise;
 for(const h of m21SpiralHeights(x,z))if(h-.24>=feet+.7)ret=Math.min(ret,h-.24);
 return ret;
}

/**
 * Indexed lengthwise panels, grouped by rise. Walls carry the deck on chrome
 * brackets, guardrails allow sightlines, and the centre remains open to the roof.
 */
export function renderM21Spiral(T,group,{dark,frame,grate,steel,glow,pushLight,solid,box,tube,sign,low=false,decor=true}){
 const half=SPIRAL.half;
 // Preserve the tread texture but keep the underside-readable steel distinct
 // from the black walls in the large hall. No extra light sources or textures.
 const tread=grate.clone();
 tread.name='Acier strié de la passerelle';
 tread.color.setHex(0x747474);tread.emissive.setHex(0x191919);tread.emissiveIntensity=.58;
 let triangles=0,railCount=0,renderBatches=0;
 const vec=p=>[p.x,p.y,p.z],raised=(p,h)=>({...p,y:p.y+h});
 function batch(parent){
  const maps=new Map();
  function quad(m,a,b,c,d,flip=false){
   if(!decor)return;
   let g=maps.get(m);
   if(!g)maps.set(m,g={p:[],uv:[],i:[]});
   const i=g.p.length/3,dx=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z),dy=Math.hypot(d.x-a.x,d.y-a.y,d.z-a.z);
   g.p.push(...vec(a),...vec(b),...vec(c),...vec(d));
   g.uv.push(0,0,dx*.85,0,dx*.85,dy*.85,0,dy*.85);
   g.i.push(...(flip?[i,i+2,i+1,i,i+3,i+2]:[i,i+1,i+2,i,i+2,i+3]));
  }
  function finish(){
   for(const [m,g] of maps){
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(g.p,3));
    geom.setAttribute('uv',new T.Float32BufferAttribute(g.uv,2));
    geom.setIndex(g.i);geom.computeVertexNormals();geom.computeBoundingSphere();
    const mesh=new T.Mesh(geom,m);mesh.name='Colimaçon / '+m.name;parent.add(mesh);
    if(m===glow)pushLight(mesh);
    triangles+=g.i.length/3;renderBatches++;
   }
  }
  return {quad,finish};
 }
 function railStrip(quad,a,b,h,w,m){
  const d=Math.hypot(b.x-a.x,b.z-a.z);const x=(b.z-a.z)*w/d,z=(a.x-b.x)*w/d;
  if(d<.003)return;
  const off=(p,s,Y)=>({x:p.x+x*s,y:p.y+h+Y,z:p.z+z*s});
  quad(m,off(a,-1,.033),off(a,1,.033),off(b,1,.033),off(b,-1,.033),true);
  quad(m,off(a,-1,-.027),off(a,-1,.033),off(b,-1,.033),off(b,-1,-.027),true);
  quad(m,off(a,1,-.027),off(a,1,.033),off(b,1,.033),off(b,1,-.027));
 }
 function railCollider(a,b,side=0){
  const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz),x=(a.x+b.x)*.5,z=(a.z+b.z)*.5,y=Math.min(a.y,b.y),yaw=Math.atan2(dx,dz);
  if(l<.18)return;
  const cx=x-dz/l*side*.17,cz=z+dx/l*side*.17;
  const mid=(h,w)=>makeShotBeam([a.x,a.y+h,a.z],[b.x,b.y+h,b.z],w,'metal');
  solid({kind:'m21-spiral-rail',x:cx,z:cz,hx:.053,hz:Math.max(.052,l*.5-.21),baseY:y,height:1.08+Math.abs(a.y-b.y),collisionYaw:yaw,
   surface:'metal',walkableSurface:true,traversalFloor:true,shotParts:[mid(.49,.054),mid(1.016,.063)],shotBounds:{x,z,y,hx:.072,hz:l*.5+.042,height:1.14+Math.abs(a.y-b.y),collisionYaw:yaw}});
  railCount++;
 }
 const thresholds=railBreaks;
 for(let turn=0;turn<3;turn++){
  const g=new T.Group();g.name='Colimaçon mural — montée '+(turn+2);group.add(g);
  const {quad,finish}=batch(g),a0=turn*total/3,b0=(turn+1)*total/3;
  for(const [i,{a,b,A,B,C,D}] of decks[turn].entries()){
   quad(tread,A,B,C,D,true);quad(dark,raised(A,-.17),raised(D,-.17),raised(C,-.17),raised(B,-.17),true);
   quad(frame,raised(A,-.18),A,D,raised(D,-.18),true);
   quad(frame,raised(B,-.18),raised(C,-.18),C,B,true);
   for(const [lo,hi] of [[-half+.043,-.014],[.014,half-.043]]){
    const u=a+.009,v=b-.009;if(v<=u)continue;
    quad(tread,raised(along(u,hi),.014),raised(along(u,lo),.014),raised(along(v,lo),.014),raised(along(v,hi),.014),true);
   }
   // Two subtle inset guides reveal the walkable slab without lighting the void.
   if(i%2===0&&b-a>.26)for(const edge of [-1,1]){
    const f=edge*(half-.24),g=edge*(half-.198),l=Math.min(f,g),h=Math.max(f,g);
    const u=a+.10,v=b-.10;
    quad(glow,raised(along(u,h),.024),raised(along(u,l),.024),
      raised(along(v,l),.024),raised(along(v,h),.024),true);
   }
   for(const k of [-1,1]){
    if((k===-1&&b<=2.52002)||(k===1&&a>=total-1.54002))continue;
    const R=along(a,half*k),S=along(b,half*k);
    railStrip(quad,R,S,1.016,.031,steel);
    railStrip(quad,R,S,.49,.024,frame);
    if(i%(low?3:2)===0){
     box(frame,R.x,R.y+.511,R.z,.074,1.02,.079);
     box(dark,R.x,R.y+.034,R.z,.15,.051,.157);
     if(i%6===0&&k===-1)box(glow,R.x,R.y+.74,R.z,.061,.14,.054,{gate:'power'});
    }
   }
   if(i%3===0){
    const p=along((a+b)*.5,half-.13);
    const wall=[{x:-13.77,z:p.z,d:Math.abs(p.x+13.77)},{x:13.77,z:p.z,d:Math.abs(p.x-13.77)},
     {x:p.x,z:32.25,d:Math.abs(p.z-32.25)},{x:p.x,z:60.76,d:Math.abs(p.z-60.76)}].sort((a,b)=>a.d-b.d)[0];
    const overPort=(Math.abs(wall.x)>13&&p.y<4.4&&(wall.x<0?Math.abs(p.z-43)<2.13:Math.abs(p.z-49)<2.13))||
     (wall.z>60&&p.y>13.0&&Math.abs(p.x)<2.05);
    if(!overPort){
     const x=(wall.x+p.x)*.5,z=(wall.z+p.z)*.5;
     box(frame,x,p.y-.19,z,Math.abs(wall.x-p.x)+.20,.135,Math.abs(wall.z-p.z)+.22);
     box(steel,wall.x,p.y-.32,wall.z,.22,.52,.245);
     tube(frame,[p.x,p.y-.18,p.z],[wall.x,p.y-.72,wall.z],.046);
    }
   }
  }
  const collisionCuts=[a0,b0,...nodes.map(n=>n.s),...thresholds,a0+(b0-a0)*.055,b0-(b0-a0)*.055]
   .filter(x=>x>=a0&&x<=b0).sort((a,b)=>a-b);
  for(let i=1;i<collisionCuts.length;i++){
   const a=collisionCuts[i-1],b=collisionCuts[i];if(b-a<1e-8)continue;
   const n=Math.ceil((b-a)/2.34);
   for(let j=0;j<n;j++)for(const k of [-1,1]){
    const u=a+(b-a)*j/n,v=a+(b-a)*(j+1)/n;
    if((k===-1&&v<=2.52002)||(k===1&&u>=total-1.54002))continue;
    railCollider(along(u,half*k),along(v,half*k),k);
   }
  }
  finish();
 }
 function plateMesh(p){
  box(dark,(p.x1+p.x2)/2,p.y-.115,(p.z1+p.z2)/2,p.x2-p.x1,.205,p.z2-p.z1);
  const nx=Math.ceil((p.x2-p.x1)/1.52),nz=Math.ceil((p.z2-p.z1)/1.15),dx=(p.x2-p.x1)/nx,dz=(p.z2-p.z1)/nz;
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)box(grate,p.x1+(i+.5)*dx,p.y-.002,p.z1+(j+.5)*dz,dx-.023,.036,dz-.023,{tone:((i*3+j)%5-2)*.036});
 }
 for(const p of plates)plateMesh(p);
 const roof=M21_LEVELS[4];
 for(const x of [-1.53,1.53]){
  for(const [h,r] of [[.49,.029],[1.04,.041]])tube(steel,[x,roof+h,60.24],[x,roof+h,60.87],r);
  box(frame,x,roof+.51,60.44,.081,1.02,.082);
  railCollider({x,y:roof,z:60.23},{x,y:roof,z:60.87});
 }
 // Ground: the old centre catwalk stays. Upper floors are marked beside their actual wall landings.
 for(let i=1;i<=3;i++){
  const p=along(total*i/3,half+.15);
  const marker=along(total*i/3,half+.32),y=M21_LEVELS[i+1]+1.62;
  const angle=Math.atan2(p.x-marker.x,p.z-marker.z);
  box(dark,p.x,y,p.z,1.27,.39,.12,{ry:angle});
  const x=p.x+(p.x-marker.x)*.4,z=p.z+(p.z-marker.z)*.4;
  sign(12+i,x,y,z,1.22,.34,angle,'power');
 }
 return {landings:M21_LEVELS.length,alignment:'periphery',meters:+total.toFixed(2),renderBatches,triangles,railCount};
}
