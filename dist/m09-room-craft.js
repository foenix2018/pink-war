import {compactFixedVertices} from './fixed-vertex-packing.js';
import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

export function roomCraft(T,root,label,{span=30}={}){
 const group=new T.Group();group.name=label;root.add(group);
 const sites=[],buckets=new Map();
 const paint=new T.MeshStandardMaterial({vertexColors:true,metalness:.18,roughness:.72});
 const lights=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
 const mk=(name,[x,y,z],yaw=0)=>{
  sites.push(name);const world=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw),new T.Vector3(1,1,1));
  const add=(g,[u,v,w],hex,{rx=0,rz=0,on=false}={})=>{
   const geo=g.index?g.toNonIndexed():g;
   const q=new T.Quaternion().setFromEuler(new T.Euler(rx,0,rz));
   geo.clearGroups();geo.applyMatrix4(world.clone().multiply(new T.Matrix4().compose(new T.Vector3(u,v,w),q,new T.Vector3(1,1,1))));
   const c=new T.Color(hex),col=new Float32Array(geo.attributes.position.count*3);for(let i=0;i<col.length;i+=3)c.toArray(col,i);
   geo.setAttribute('color',new T.BufferAttribute(col,3));if(geo!==g)g.dispose();
   const key=[Math.floor(x/span),Math.floor(z/span),on?'e':'p'].join(':');if(!buckets.has(key))buckets.set(key,{on,parts:[]});buckets.get(key).parts.push(geo);
  };
  return {
   geometry:(g,a,c,angles)=>add(g,a,c,angles),
   box:(a,size,c,angles)=>add(new T.BoxGeometry(...size),a,c,angles),
   cyl:(a,[r1,r2,h],c,angles)=>add(new T.CylinderGeometry(r1,r2,h,8),a,c,angles),
   shell:(a,[w,h,d],c,angles)=>{
    const shape=new T.Shape(),u=w/2,v=h/2,k=Math.min(u,v)*.38;
    [[-u+k,-v],[u-k,-v],[u,-v+k],[u,v-k],[u-k,v],[-u+k,v],[-u,v-k],[-u,-v+k]].forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
    const g=new T.ExtrudeGeometry(shape,{bevelEnabled:false,steps:1,depth:d});g.translate(0,0,-d/2);add(g,a,c,angles);
   },
   loop:(a,[r,d],c,angles)=>add(new T.TorusGeometry(r,d,5,10),a,c,angles)
  };
 };
 return {mk,finish(){
  let input=0,triangles=0;
  for(const [key,{on,parts}] of buckets){input+=parts.length;const g=mergeGeometries(parts,false);parts.forEach(p=>p.dispose());triangles+=(g.index?.count??g.attributes.position.count)/3;compactFixedVertices(T,g);g.computeBoundingSphere();const mesh=new T.Mesh(g,on?lights:paint);mesh.name=label+' · '+key;group.add(mesh);}
  return {sites,drawCalls:buckets.size,input,triangles,dispose(){group.traverse(o=>{if(o.isMesh)o.geometry.dispose();});paint.dispose();lights.dispose();root.remove(group);}};
 }};
}

// Pack meshes authored with the conventional Mesh API when surface families
// share a matte paint response. Preserve original transforms and emissive split.
export function packRoomMeshes(T,source,sourceSites,{span=32}={}){
 const root=source.parent,label=source.name,kit=roomCraft(T,root,label,{span});
 source.updateWorldMatrix(true,true);
 for(const [name,node] of Object.entries(sourceSites)){
  node.updateMatrix();
  const writer=kit.mk(name,[node.position.x,node.position.y,node.position.z]);
  const offset=new T.Matrix4().makeTranslation(-node.position.x,-node.position.y,-node.position.z);
  node.traverse(mesh=>{
   if(!mesh.isMesh||!mesh.geometry||!mesh.material?.color)return;
   mesh.updateMatrix();
   const g=mesh.geometry.clone().applyMatrix4(offset.clone().multiply(node.matrix).multiply(mesh.matrix));
   const tint=mesh.material.color.clone();if(mesh.material.map&&!mesh.material.isMeshBasicMaterial)tint.multiplyScalar(.72);
   writer.geometry(g,[0,0,0],tint,{on:!!mesh.material.isMeshBasicMaterial});
   mesh.geometry.dispose();
  });
 }
 source.removeFromParent();return kit.finish();
}
