import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';

export function resonanceOpticPoses(sites){
 return sites.map(([x,z])=>({x,y:16,z,yaw:Math.atan2(5-x,-44-z)}));
}
export function mountM12Optiques230(T,parent,M,placements,{compact}){
 const root=new T.Group();root.name='N12 / Optiques de Résonance';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m12/refit230/'+name+'.glb.gz?v=230',import.meta.url),castShadow:()=>false});
 const key='optiques du dome';
 let spare=[];
 function fallback(){
  const radial=compact?10:12,unit=new T.CylinderGeometry(1,1,1,radial);
  const a=new T.InstancedMesh(unit,M.steel,placements.length*2),b=new T.InstancedMesh(unit,M.dark,placements.length),c=new T.InstancedMesh(unit,M.gold,placements.length*3);
  const m=new T.Object3D();
  const set=(mesh,i,x,y,z,w,h,d,pitch=0,yaw=0)=>{m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(pitch,yaw,0,'YXZ');m.updateMatrix();mesh.setMatrixAt(i,m.matrix);};
  placements.forEach(({x,y,z,yaw},i)=>{
   set(a,i*2,x,y+.075,z,.42,.14,.42);
   set(b,i,x,y+.24,z,.27,.25,.27);
   set(a,i*2+1,x,y+.39,z,.20,.29,.20,.72,yaw);
   for(let j=0;j<3;j++){const v=j*2*Math.PI/3;set(c,i*3+j,x+Math.cos(v)*.32,y+.15,z+Math.sin(v)*.32,.031,.044,.031);}
  });
  spare=[a,b,c];
  for(const mesh of spare){mesh.instanceMatrix.needsUpdate=true;mesh.receiveShadow=true;mesh.computeBoundingSphere();root.add(mesh);}
 }
 const ready=kit.set(key,{standard:'optiques-resonance-v230',compact:'optiques-resonance-v230-compact',placements,limit:110_000},fallback).then(()=>{
  kit.handle(key)?.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;o.receiveShadow=true;
   const m=o.material;m.normalMap??=M.steel.normalMap;m.normalScale?.set(.49,.49);
   m.roughnessMap??=M.steel.roughnessMap;m.needsUpdate=true;
  });
 });
 return {ready,stats:()=>({...kit.stats()[key],fallback:spare.length>0}),dispose(){
  kit.dispose();spare[0]?.geometry.dispose();for(const mesh of spare)mesh.dispose();root.removeFromParent();
 }};
}
