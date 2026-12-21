const URL_PLANTING=new URL('./assets/m20/aube-herbes.glb?v=blender-aube-plantes-1',import.meta.url).href;
export function loadDawnPlanting(T,root,slots,legacy,loader){
 let cancelled=false,batches=[],free=()=>{};
 const ready=Promise.resolve().then(()=>loader.loadAsync(URL_PLANTING)).then(({scene})=>{
  const parts=[];
  scene.updateMatrixWorld(true);
  scene.traverse(o=>{if(o.isMesh)parts.push(o);});
  const meshes=new Set(parts.map(p=>p.geometry)),mats=new Set(parts.map(p=>p.material));
  const textures=new Set();for(const m of mats)for(const v of Object.values(m))if(v?.isTexture)textures.add(v);
  free=()=>{for(const t of textures)t.dispose();for(const g of meshes)g.dispose();for(const m of mats)m.dispose();};
  if(cancelled||!parts.length||!slots.length){free();return false;}
  const pose=new T.Matrix4(),mat=new T.Matrix4();
  batches=parts.map(p=>{
   const batch=new T.InstancedMesh(p.geometry,p.material,slots.length);
   for(let i=0;i<slots.length;i++){
    const {x,y,z,yaw}=slots[i];pose.makeRotationY(yaw);pose.setPosition(x,y,z);mat.multiplyMatrices(pose,p.matrixWorld);batch.setMatrixAt(i,mat);
   }
   batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();batch.receiveShadow=true;batch.castShadow=false;return batch;
  });
  const rig=new T.Group();rig.name='N20 • Aube • plantations de terrasse';root.add(rig);
  for(const b of batches)rig.add(b);
  for(const o of legacy)o.visible=false;return true;
 }).catch(()=>false);
 return {ready,count:()=>batches.length?slots.length:0,dispose(){
  cancelled=true;
  const rig=batches[0]?.parent;
  for(const b of batches)b.dispose();
  rig?.removeFromParent();batches=[];
  free();free=()=>{};for(const o of legacy)o.visible=true;
 }};
}
