import {Assembly} from './geo.js';

// A blind service local stays non-enterable. The aperture in its front is
// cut around a visibly closed rolling shutter; the physics footprint does
// not change. The taper is an actual shell with end returns, not a decal.
export function m07ServiceStorePlan(width,height){
 if(width<6||height<3)return null;
 return {opening:{x:-.60,w:3.58,h:2.72,y:.02},
   band:[[-width*.46,0,.03],[-width*.38,.41,.13],[-2.90,.89,.34],[-2.08,1,.48],
    [.82,1,.44],[1.84,.50,.30],[width*.41,.24,.14],[width*.46,0,.03]],height};
}

export function buildM07ServiceStore(T,{plan,low,materials,transform,parts}){
 const {opening:o,height:H,band}=plan,{metal,rust,concrete,dark}=materials;
 const assembly=new Assembly();
 const add=(g,m)=>{assembly.add(transform(g),m,null,false);g.dispose();};
 const box=(m,x,y,z,w,h,d)=>add(new T.BoxGeometry(w,h,d).translate(x,y,z),m);
 const rs=.112;
 box(dark,o.x,o.y+o.h/2,-.37,o.w+.03,o.h+.02,.13);
 // The rolling drum recess closes behind the lintel. An oblique view
 // cannot see daylight through a supposed closed shutter.
 box(dark,o.x,o.y+o.h-.052,-.212,o.w+.056,.123,.497);
 box(metal,o.x,o.y+o.h-.105,-.051,o.w+.013,.062,.108);

 const N=low?13:19,slat=(o.h-.07)/N;
 for(let i=0;i<N;i++){
  const z=-.283+Math.min(i,N-1-i)*.0004;
  const g=new T.BoxGeometry(o.w-.071,slat*.79,.105).rotateX(-rs).translate(o.x,o.y+.035+slat*(i+.5),z);
  add(g,i%7===1?rust:metal);
 }
 // Low sill, deep guides, and a physical bottom locking beam.
 box(metal,o.x,.028,-.204,o.w+.19,.058,.58);
 box(metal,o.x,.177,-.249,o.w-.034,.123,.14);
 for(const sign of [-1,1]){
  const x=o.x+sign*(o.w/2+.065);
  box(metal,x,(o.h+o.y)*.5,-.137,.128,o.h+.085,.43);
  box(concrete,x+sign*.057,(o.h+o.y)*.5,-.265,.23,o.h+.06,.50);
 }
 const faces=new Map(),addFace=(m,q,flip=false)=>{
  if(!faces.has(m))faces.set(m,{p:[],uv:[]});const v=faces.get(m);
  for(const i of (flip?[0,2,1,0,3,2]:[0,1,2,0,2,3])){const P=q[i];v.p.push(...P);v.uv.push(P[0]/2.2,(P[1]+P[2])/1.85);}
 };
 const rim=([x,h,d])=>({x,wall:H-.42,hi:H-.31+.21*h,lo:H-.46-.18*h,d});
 const v=(p,y,z)=>[p.x,y,z];
 for(let i=1;i<band.length;i++){
  const a=rim(band[i-1]),b=rim(band[i]);
  addFace(concrete,[v(a,a.wall,-.016),v(a,a.hi,a.d),v(b,b.hi,b.d),v(b,b.wall,-.016)]);
  addFace(metal,[v(a,a.lo,a.d),v(b,b.lo,b.d),v(b,b.hi,b.d),v(a,a.hi,a.d)]);
  addFace(rust,[v(a,a.lo,a.d),v(a,a.wall-.056,-.016),v(b,b.wall-.056,-.016),v(b,b.lo,b.d)]);
 }
 for(const i of [0,band.length-1]){
  const a=rim(band[i]);
  addFace(metal,[v(a,a.wall,-.016),v(a,a.hi,a.d),v(a,a.lo,a.d),v(a,a.wall-.056,-.016)],i===0);
 }
 for(const [m,{p,uv}] of faces){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();add(g,m);
 }
 const root=new T.Group();root.name='Centre / fermeture du local de service';
 assembly.build(root,{name:root.name});
 for(const item of assembly.items)item.geometry.dispose();
 assembly.items.length=0;
 const metrics={batches:root.children.length,triangles:root.children.reduce((sum,o)=>sum+o.geometry.attributes.position.count/3,0)};
 root.children.forEach(m=>{m.castShadow=!low;m.receiveShadow=true;parts.push(m);});
 return metrics;
}
