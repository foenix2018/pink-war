import {ENTRY_SENSOR_MESH} from './campaign-floor-sensor-mesh.js?v=1';

export function buildCampaignFloorSensors(T,root,points){
 const geometry=new T.BufferGeometry();
 for(const role of ['position','normal','color'])geometry.setAttribute(role,new T.Float32BufferAttribute(ENTRY_SENSOR_MESH[role],3));
 geometry.setIndex(new T.Uint16BufferAttribute(ENTRY_SENSOR_MESH.index,1));
 const shell=new T.MeshStandardMaterial({vertexColors:true,metalness:.48,roughness:.71});
 const lens=new T.MeshBasicMaterial({toneMapped:false});
 const haloGeometry=new T.CircleGeometry(.025,8).rotateX(-Math.PI/2);
 const housing=new T.InstancedMesh(geometry,shell,points.length);
 const lamps=new T.InstancedMesh(haloGeometry,lens,points.length);
 const matrix=new T.Matrix4(),pose=new T.Object3D();
 const color=new T.Color(),armed=new T.Color(0x56766c),alert=new T.Color(0xff9a40);
 housing.name='Détecteurs ORDRE · affleurants';lamps.name='Détecteurs ORDRE · optiques';
 for(const [i,p] of points.entries()){
  pose.position.set(p.x,p.y-.018,p.z);
  pose.rotation.set(0,p.yaw,0);
  pose.updateMatrix();
  housing.setMatrixAt(i,pose.matrix);
  lamps.setMatrixAt(i,matrix.makeTranslation(.058,.192,0).premultiply(pose.matrix));
  lamps.setColorAt(i,armed);
 }
 housing.computeBoundingSphere();lamps.computeBoundingSphere();housing.receiveShadow=true;root.add(housing,lamps);
 let active=null,phase=null;
 return {
  set(id){active=id??null;phase=null;},
  update(t){
   const blink=active===null?false:Math.floor(t*4)%2===0;
   if(blink===phase)return;
   phase=blink;
   for(const [i,p] of points.entries()){
    if(p.id===active)color.copy(alert).multiplyScalar(blink?1:.36);else color.copy(armed);
    lamps.setColorAt(i,color);
   }
   lamps.instanceColor.needsUpdate=true;
  },
  stats:()=>({count:points.length,active,draws:2,triangles:(geometry.index.count+haloGeometry.index.count)*points.length/3}),
  dispose(){root.remove(housing,lamps);housing.dispose();lamps.dispose();geometry.dispose();haloGeometry.dispose();shell.dispose();lens.dispose();}
 };
}
