import {WALLS,ROOMS,FLOORS,BRIDGES,ANNEXES,RAMPS,inside} from './m13-layout.js';

export const MASSIF_SKY='./assets/cc0-m13-env/massif-levee.webp';
export const MASSIF_RIDGES=Object.freeze([
 {x:-165,z:-116,w:58,d:31,h:36},{x:-102,z:-137,w:54,d:44,h:65},
 {x:-35,z:-151,w:80,d:39,h:82},{x:65,z:-163,w:98,d:35,h:66},
 {x:153,z:-141,w:72,d:41,h:59},{x:179,z:-89,w:35,d:31,h:39}
].map(Object.freeze));
export function massifRidgeGeometry(T){
 const verts=[],colors=[],indices=[],n=48;
 const ash=new T.Color(0x263244),snow=new T.Color(0x576478);
 for(let row=0;row<5;row++)for(let i=0;i<=n;i++){
  const x=-234+i*468/n;
  let crest=16;
  for(const m of MASSIF_RIDGES){
   const dd=(x-m.x)/(m.w*.42);
   crest=Math.max(crest,14+m.h*.83*Math.exp(-dd*dd)*(.91+.071*Math.sin(x*.19)+.043*Math.sin(x*.36)));
  }
  crest+=Math.pow(Math.sin(x*.078),2)*9;
  const z=-133-row*19.5+3.1*Math.sin(x*.047+row*.7)+1.8*Math.sin(x*.19);
  const relief=[-48,-13+crest*.48,crest*.90,crest*.73,-1+crest*.47][row];
  verts.push(x,z>-126?-45:relief+Math.sin(x*.21)*row*.63,z);
  const f=[0,.14,.71,.55,.31][row]+Math.sin(x*.11+.2)*.07;
  const c=ash.clone().lerp(snow,Math.max(0,f));colors.push(c.r,c.g,c.b);
 }
 for(let r=0;r<4;r++)for(let i=0;i<n;i++){
  const a=r*(n+1)+i,b=a+n+1;
  indices.push(a,b,a+1,a+1,b,b+1);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeBoundingSphere();return g;
}
export function massifFacadePlan({compact=false}={}){
 const planned=[];
 for(const o of WALLS){
  const along=o.w>o.d,span=along?o.w:o.d,n=Math.max(2,Math.ceil(span/(compact?4.65:3.2))),gap=span/n;
  for(let k=0;k<n;k++)planned.push({along,x:o.x,z:o.z,centre:(k+.5-n/2)*gap,span:gap-.26,height:o.h,half:(along?o.d:o.w)/2,wall:o.id,even:k%2===0});
 }
 return planned;
}
export function underdeckSupports(){
 const supports=[];
 for(const f of [...FLOORS,...ANNEXES]){
  const n=Math.max(2,Math.ceil(f.w/13));
  for(let i=0;i<n;i++){
   const x=f.x1+(i+.5)*f.w/n,z=f.z2,h=f.height;
   if(inside(x,z+.9))continue;
   supports.push({id:f.id,x,z,y:h,north:false});
  }
 }
 for(const f of BRIDGES.filter(f=>f.w>50)){
  for(let x=f.x1+8;x<f.x2-6;x+=12.2){
   if(FLOORS.some(a=>x>a.x1-1&&x<a.x2+1&&f.z>=a.z1-1&&f.z<=a.z2+1))continue;
   supports.push({id:f.id,x,z:f.z2,y:f.height,bridge:true});
  }
 }
 return supports;
}
export function paintMassifDepth({box,beam,inst},{compact=false}={}){
 const facades=massifFacadePlan({compact}),supports=underdeckSupports();
 let parts=0;
 const draw=(...v)=>{parts++;box(...v);},bar=(...v)=>{parts++;beam(...v);};
 for(const f of facades)for(const side of [-1,1]){
  const stain=f.wall.startsWith('archives')?'copper':f.wall.startsWith('stase')?'polymer':'ceramic';
  const face=(material,u,y,w,h,t,off=0)=>{
   const p=(f.along?f.z:f.x)+side*(f.half+t/2+off),c=f.centre+u;
   draw(f.along?f.x+c:p,8+y,f.along?p:f.z+c,f.along?w:t,h,f.along?t:w,material);
  };
  face('dark',0,1.31,f.span-.08,.055,.092);
  face(stain,0,f.height-1.42,f.span,.69,.061);
  face('steel',0,f.height-1.02,f.span,.107,.079);
  face('paint',-f.span*.42,f.height-1.53,.129,1.31,.088);
  if(f.even){
   face('rubber',0,f.height-1.41,Math.min(1.46,f.span-.2),.42,.091);
   for(const a of [-.135,0,.135])face('grate',0,f.height-1.41+a,Math.min(1.29,f.span-.3),.038,.052,.082);
  }
 }
 for(const r of ROOMS){
  for(const s of [-1,1]){
   const x=r.x+s*r.w*.22,z=r.z-r.d*.20,y=8+r.h+.91;
   draw(x,y-.22,z,3.54,.42,2.1,'dark');draw(x,y+.13,z,3.46,.33,1.96,'steel');
   for(const q of [-1,1]){
    draw(x+q*.71,y+.32,z,.84,.092,1.51,'rubber');
    for(let i=-2;i<=2;i++)draw(x+q*.71+i*.13,y+.375,z,.032,.096,1.39,'grate');
   }
  }
 }
 for(const p of supports){
  const z=p.z-.22,pier=p.bridge?1.18:1.75,y=p.y;
  draw(p.x,y-3.95,z,pier,7.15,.66,'steel');
  draw(p.x,y-1.13,z+.16,pier+1.73,.54,1.15,'dark');
  bar([p.x-pier*.75,y-3.98,z+.13],[p.x,y-1.16,z-1.53],.18,'steel');
  bar([p.x+pier*.75,y-3.98,z+.13],[p.x,y-1.16,z-1.53],.18,'steel');
  for(const side of [-1,1]){
   draw(p.x+side*.36,y-4.8,z+.306,.098,2.8,.13,'paint');
   if(!compact)draw(p.x+side*.49,y-2.59,z+.34,.15,.86,.10,'rust');
  }
  if(p.bridge){inst('rock','terrainRock',p.x,y-17,z-1.4,2.15,10.7,2.8,0,.32);parts++;}
 }
 return {facadeBays:facades.length,supports:supports.length,roofVents:ROOMS.length*2,ridges:MASSIF_RIDGES.length,parts};
}
