import {Assembly,limb} from './geo.js';

// Anchors sit on the authored southern wall, not in the ten metre gap.
export function m07ExtractionGatewayPlan(court){
 const z=32,y=court.y;
 return {opening:[66,76],z,base:y+.965,anchors:[65.40,76.60],
  ridge:[[65.40,y+2.10],[66.20,y+3.58],[68.40,y+4.41],[71.52,y+4.73],[74.21,y+4.08],[76.02,y+3.28],[76.60,y+2.10]]};
}

export function buildM07ExtractionGateway(T,{court,parts,materials,low=false}){
 const p=m07ExtractionGatewayPlan(court),{metal,dark,concrete,rust}=materials;
 const a=new Assembly(),add=(g,m)=>{a.add(g,m,null,!low);g.dispose();};
 const strip=(m,Q)=>{const g=new T.BufferGeometry(),v=[],uv=[];for(const k of [0,1,2,0,2,3]){
  const [x,y,z]=Q[k];v.push(x,y,z);uv.push(x*.36,(y+z)*.36);
 }g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();add(g,m);};
 const P=([x,y],z,d=0)=>[x,y-d,z],A=p.z-.54,B=p.z+.54,d=.24;
 for(let i=1;i<p.ridge.length;i++){
  const u=p.ridge[i-1],v=p.ridge[i];
  strip(metal,[P(u,A),P(u,B),P(v,B),P(v,A)]);
  strip(rust,[P(v,A,d),P(v,B,d),P(u,B,d),P(u,A,d)]);
  strip(dark,[P(u,A),P(v,A),P(v,A,d),P(u,A,d)]);
  strip(dark,[P(v,B),P(u,B),P(u,B,d),P(v,B,d)]);
 }
 for(const [i,x] of p.anchors.entries()){
  const top=i?p.ridge.at(-1)[1]:p.ridge[0][1],h=top-p.base;
  add(new T.BoxGeometry(.61,h,.61).translate(x,p.base+h*.5,p.z),concrete);
  add(new T.BoxGeometry(.69,.17,.69).translate(x,p.base+.085,p.z),metal);
  add(limb([x,top-.10,p.z],[x+(i?-1:1)*.84,top+1.25,p.z],.145,.116,4),metal);
 }
 const root=new T.Group();root.name='Centre de la Cascade / seuil d’extraction';
 a.build(root,{name:root.name});for(const item of a.items)item.geometry.dispose();
 root.traverse(o=>{if(o.isMesh){o.receiveShadow=true;parts.push(o);}});
 return {roofFacets:p.ridge.length-1,materials:root.children.length};
}
