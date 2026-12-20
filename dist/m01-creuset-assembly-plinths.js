import {plinthData} from './m01-creuset-assembly-plinths-data.js?v=uv-2';

export const ASSEMBLY_ARMS=Object.freeze([[270,341,-1.28,3.25],[463,277,.855,3.85],[465,528,1.35,3.20]].map(Object.freeze));
export const ASSEMBLY_DECKS=Object.freeze([[343,268,395,370],[306,385,344,394],[290,457,336,466],[382,390,428,400],[378,487,408,497],[419,369,439,384],[303,514,337,524]].map(Object.freeze));
export function fitAssemblyPlinths(T,room,{wx,wz,scale,material}){
 const p=[],n=[],uv=[],c=[],ix=[];
 function append([source,normals,tex,tint,faces],x,y,z,X=1,Z=1,shade=1,Y=1){
  const first=p.length/3,full=X===1&&Z===1;
  for(let j=0;j<source.length;j+=3){
   p.push(source[j]*X+x,source[j+1]*Y+y,source[j+2]*Z+z);
   const nn=Math.hypot(normals[j]/X,normals[j+1]/Y,normals[j+2]/Z)||1;
   n.push(normals[j]/X/nn,normals[j+1]/Y/nn,normals[j+2]/Z/nn);
   c.push(tint[j]*shade,tint[j+1]*shade,tint[j+2]*shade);
   if(full)uv.push(tex[j/3*2]+x*.11,tex[j/3*2+1]*Y+z*.11);
   else uv.push((source[j]*X+x)*.39,(source[j+2]*Z+z)*.39);
  }
  for(const id of faces)ix.push(first+id);
 }
 for(const [j,[u,v,,armScale]] of ASSEMBLY_ARMS.entries()){
  const x=wx(v),z=wz(u),shade=[1,.92,.97][j];
  append(plinthData[0],x,0,z,1,1,shade);
  // Lowest authored vertex of the fixed swivel shoe is 0.93 m in the unscaled mesh.
  const y=.944,bearing=.98+.93*armScale;
  append(plinthData[2],x,y,z,1,1,shade,bearing-y+.01);
 }
 let ribs=0;
 for(const [u,v,U,V] of ASSEMBLY_DECKS)for(let t=u+3;t<U;t+=7){
  append(plinthData[1],wx((v+V)/2),.245,wz(t),(V-v-.9)*scale,1.25*scale,.86);ribs++;
 }
 const g=new T.BufferGeometry();
 for(const [name,data,size] of [['position',p,3],['normal',n,3],['uv',uv,2],['color',c,3]])
  g.setAttribute(name,new T.Float32BufferAttribute(data,size));
 g.setIndex(ix);
 const m=material.clone();m.name='Assemblage · fer noir des socles';m.vertexColors=true;m.color.multiplyScalar(1.19);
 const mesh=new T.Mesh(g,m);mesh.name='Assemblage · socles boulonnés et stries';mesh.userData.ribs=ribs;
 mesh.updateMatrix();mesh.matrixAutoUpdate=false;room.add(mesh);
 return {mesh,triangles:ix.length/3,batches:1};
}
