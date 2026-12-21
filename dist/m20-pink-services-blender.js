import {pinkCradleServicePlan} from './m20-pink-cradle-service.js?v=blender-raccords-1';
export const pinkSlots=(props,room)=>pinkCradleServicePlan(props,room).filter(p=>Math.abs(p.underside-p.cap-3.146)<1e-5).map(p=>[p.x,p.cap,p.z]);
const URL_PINK=new URL('./assets/m20/salle-rose-raccords.glb?v=blender-raccords-1',import.meta.url).href;
export function loadPinkServices(T,root,props,room,legacy,loader){
 const slots=pinkSlots(props,room);
 let cancelled=false,batches=[],free=()=>{};
 const ready=Promise.resolve().then(()=>loader.loadAsync(URL_PINK)).then(({scene})=>{
  const parts=[];
  scene.updateMatrixWorld(true);
  scene.traverse(o=>{if(o.isMesh)parts.push(o);});
  const meshes=new Set(parts.map(p=>p.geometry)),mats=new Set(parts.map(p=>p.material));
  const textures=new Set();for(const m of mats)for(const v of Object.values(m))if(v?.isTexture)textures.add(v);
  free=()=>{for(const t of textures)t.dispose();for(const g of meshes)g.dispose();for(const m of mats)m.dispose();};
  if(cancelled||!parts.length||slots.length!==2){free();return false;}
  const pose=new T.Matrix4(),mat=new T.Matrix4();
  batches=parts.map(p=>{
   const batch=new T.InstancedMesh(p.geometry,p.material,slots.length);
   for(let i=0;i<slots.length;i++){
    pose.makeTranslation(...slots[i]);mat.multiplyMatrices(pose,p.matrixWorld);batch.setMatrixAt(i,mat);
   }
   batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();batch.receiveShadow=true;batch.castShadow=false;return batch;
  });
  const rig=new T.Group();rig.name='N20 • Salle rose • conduites de synchronisation';root.add(rig);
  for(const b of batches)rig.add(b);
  legacy.visible=false;return true;
 }).catch(()=>false);
 return {ready,count:()=>batches.length?slots.length:0,dispose(){
  cancelled=true;
  const rig=batches[0]?.parent;
  for(const b of batches)b.dispose();
  rig?.removeFromParent();batches=[];
  free();free=()=>{};legacy.visible=true;
 }};
}
