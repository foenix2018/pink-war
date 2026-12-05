import {Assembly} from './geo.js';
import {DEPOT,FACTORY} from './m03-layout.js';

export function m03FreightUpperPlans(){
 return [
  {id:'depot',anchor:[DEPOT.x1+.09,(DEPOT.door.z1+DEPOT.door.z2)/2],axis:[0,1],out:[-1,0],
   shape:[[-7.2,0],[ -6.25,.78],[ -4.9,1],[3.5,1],[6.06,.77],[7.2,0]],bottom:6.96,top:9.70,depth:.78,
   section:[[0,0],[.82,.20],[1,.49],[.71,.66],[.68,.78],[.12,1]],finish:'clad'},
  {id:'usine',anchor:[(FACTORY.door.x1+FACTORY.door.x2)/2,FACTORY.z2-.075],axis:[1,0],out:[0,1],
   shape:[[-8.3,0],[-7.45,.59],[-5.65,1],[-1.28,1],[.85,.88],[4.9,.95],[7.24,.57],[8.3,0]],
   bottom:9.14,top:13.18,depth:1.04,section:[[0,0],[.93,.19],[1,.43],[.38,.49],[.37,.64],[.76,.70],[.72,.92],[0,1]],finish:'inner'}
 ];
}

export function m03FreightUpperFaces(p){
 const pt=([u,f],[out,y])=>[p.anchor[0]+u*p.axis[0]+f*p.depth*out*p.out[0],p.bottom+(p.top-p.bottom)*y,p.anchor[1]+u*p.axis[1]+f*p.depth*out*p.out[1]];
 const faces=[];
 for(let i=1;i<p.shape.length;i++){
  const a=p.shape[i-1],b=p.shape[i];
  for(let j=1;j<p.section.length;j++){
   const L=p.section[j-1],H=p.section[j];
   const fold=j===3||j===4||j===p.section.length-1;
   faces.push({finish:fold?'steel':p.finish,points:[pt(a,L),pt(b,L),pt(b,H),pt(a,H)],out:p.out});
  }
 }
 return faces;
}

export function attachM03FreightUpperFaces(T,parent,{M}){
 const assembly=new Assembly(),buffers=new Map();
 for(const p of m03FreightUpperPlans())for(const {finish,points,out} of m03FreightUpperFaces(p)){
  if(!buffers.has(finish))buffers.set(finish,{position:[],uv:[]});
  const data=buffers.get(finish);
  for(const ids of [[0,1,2],[0,2,3]]){
   const q=ids.map(i=>new T.Vector3(...points[i])),n=q[1].clone().sub(q[0]).cross(q[2].clone().sub(q[0]));
   if(n.lengthSq()<1e-10)continue;
   if(n.x*out[0]+n.z*out[1]<0)q.reverse();
   for(const v of q){data.position.push(...v);data.uv.push((v.x*p.axis[0]+v.z*p.axis[1])*.48,v.y*.48);}
  }
 }
 for(const [finish,data] of buffers){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(data.position,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(data.uv,2));
  g.computeVertexNormals();
  assembly.add(g,M[finish],undefined,false);g.dispose();
 }
 const group=new T.Group();group.name='M03 / bandeaux pliés des façades de fret';parent.add(group);
 assembly.build(group,{name:group.name});
 for(const item of assembly.items)item.geometry.dispose();
 assembly.items.length=0;
 return {facades:2,triangles:group.children.reduce((sum,o)=>sum+o.geometry.attributes.position.count/3,0),batches:group.children.length};
}
