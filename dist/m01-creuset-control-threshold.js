import {controlThreshold} from './m01-creuset-control-threshold-data.js?v=1';

export function fitControlThreshold(T,room,{x,y,z,material}){
 const [p,n,u,c,idx]=controlThreshold,g=new T.BufferGeometry();
 for(const [name,arr,size] of [['position',p,3],['normal',n,3],['uv',u,2],['color',c,3]])
  g.setAttribute(name,new T.Float32BufferAttribute(arr,size));
 g.setIndex(idx);g.computeBoundingSphere();
 const m=material.clone();m.name='Fonderie · fer noir des huisseries de contrôle';m.vertexColors=true;m.color.setHex(0x454a52);m.roughness=.56;
 const mesh=new T.Mesh(g,m);mesh.name='Fonderie · huisserie et retour du sas de contrôle';
 mesh.position.set(x,y,z);mesh.rotation.y=Math.PI/2;mesh.updateMatrix();mesh.matrixAutoUpdate=false;
 room.add(mesh);return {mesh,triangles:idx.length/3,draw:1};
}
