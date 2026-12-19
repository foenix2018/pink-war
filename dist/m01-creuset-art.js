import {MACHINE} from './m01-creuset-art-data.js?v=1';

const baked=new WeakMap();
function bake(T){
 if(baked.has(T))return baked.get(T);
 const list=MACHINE.map(([key,part,p,i])=>{
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setIndex(i);g.computeVertexNormals();g.computeBoundingSphere();
  return {key,part,g,triangles:i.length/3};
 });
 baked.set(T,list);return list;
}
export function mountCreusetMachine(T,root,m,{x,y,z,yaw,scale=1}){
 const anchor=new T.Group();anchor.name='Creuset / Blender assembly manipulator';
 anchor.position.set(x,y,z);anchor.rotation.y=yaw;anchor.scale.setScalar(scale);root.add(anchor);
 const swivel=new T.Group();anchor.add(swivel);
 const wrist=new T.Group();wrist.position.set(2.93,3.98,0);swivel.add(wrist);
 const wristMesh=new T.Group();wristMesh.position.set(-2.93,-3.98,0);wrist.add(wristMesh);
 const parents=[anchor,swivel,wristMesh];let batches=0,triangles=0;
 for(const {key,part,g,triangles:count} of bake(T)){
  parents[part].add(new T.Mesh(g,m[key]));batches++;triangles+=count;
 }
 return {batches,triangles,update(t,phase,left){
  swivel.rotation.y=.23*Math.sin(t*.57+phase)*(left?1:-1);
  wrist.rotation.z=.16*Math.sin(t*1.04+phase);
 }};
}
