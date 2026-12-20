import {crateMesh} from './m01-creuset-assembly-cases-data.js?v=uv-2';
export const CREUSET_ASSEMBLY_CASES=Object.freeze([[296,364],[418,338],[450,306],[406,393],[364,422],[316,479],[402,528],[329,514],[290,435],[275,479],[430,529]].map(Object.freeze));
export function fitAssemblyCases(T,room,{wx,wz,height,material}){
 const g=new T.BufferGeometry(),[p,n,uv,c,ix]=crateMesh;
 for(const [name,data,size] of [['position',p,3],['normal',n,3],['uv',uv,2],['color',c,3]])
  g.setAttribute(name,new T.Float32BufferAttribute(data,size));
 g.setIndex(ix);
 const finish=material.clone();finish.name='Assemblage · acier noir microbrossé';finish.vertexColors=true;
 finish.color.setHex(0xb7bec9);finish.roughness=.54;finish.metalness=.66;
 if(typeof document!=='undefined'){
  const atlas=new T.TextureLoader().load(new URL('./assets/creuset/creuset-assembly-case.webp',import.meta.url).href);
  atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;finish.map=atlas;
 }
 const a=new T.InstancedMesh(g,finish,CREUSET_ASSEMBLY_CASES.length),o=new T.Object3D();
 a.name='Assemblage · caisses de transfert embouties';
 CREUSET_ASSEMBLY_CASES.forEach(([u,v],j)=>{
  const x=wx(v),z=wz(u);o.position.set(x,height(x,z),z);o.scale.setScalar(1.25);
  o.updateMatrix();a.setMatrixAt(j,o.matrix);
  a.setColorAt(j,new T.Color().setScalar([1,.88,.94,1.04][j%4]));
 });
 a.instanceMatrix.needsUpdate=true;a.instanceColor.needsUpdate=true;a.computeBoundingSphere();
 a.updateMatrix();a.matrixAutoUpdate=false;room.add(a);
 return {mesh:a,triangles:ix.length/3*a.count,batches:1};
}
