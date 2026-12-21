const url=new URL('./assets/m20/veille-facades-droites.glb?v=blender-facades-droites-1',import.meta.url).href;
export const facadePose=p=>[p.w.x,p.w.y,p.w.z,Math.atan2(...p.normal)];
export function loadM20FacadeSkins(T,root,plans,stock,loader){
 let cancelled=false,kit=null,free=()=>{};
 const ready=Promise.resolve().then(()=>loader.loadAsync(url)).then(({scene})=>{
  const variants=new Map(),geos=new Set(),mats=new Set(),tex=new Set();
  scene.updateMatrixWorld(true);
  scene.traverse(o=>{if(o.isMesh){const id=o.name.match(/Facade_S([125])$/)?.[1];if(id)variants.set(id,o);geos.add(o.geometry);
   for(const m of [].concat(o.material)){mats.add(m);for(const v of Object.values(m))if(v?.isTexture)tex.add(v);}
  }});
  const cleanup=()=>{for(const t of tex)t.dispose();for(const m of mats)m.dispose();for(const g of geos)g.dispose();};
  if(cancelled||variants.size!==3||plans.length!==6||plans.some(p=>Math.abs(p.length-13)>.005||!variants.has(p.room.id.split('-')[1]))){cleanup();return false;}
  const group=new T.Group();group.name='M20 / Parements de six façades / Blender';
  for(const [id,asset] of variants){
   const slots=plans.filter(p=>p.room.id==='sector-'+id);
   const inst=new T.InstancedMesh(asset.geometry,asset.material,slots.length),trans=new T.Matrix4(),mat=new T.Matrix4();
   slots.forEach((p,i)=>{const [x,y,z,phi]=facadePose(p);trans.makeRotationY(phi).setPosition(x,y,z);inst.setMatrixAt(i,mat.multiplyMatrices(trans,asset.matrixWorld));});
   inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();inst.receiveShadow=true;inst.castShadow=false;inst.userData.noWorldShadow=true;group.add(inst);
  }
  root.add(group);kit=group;free=cleanup;for(const o of stock)o.visible=false;
  return true;
 }).catch(()=>false);
 return {ready,loaded:()=>!!kit,dispose(){cancelled=true;if(kit){for(const o of kit.children)o.dispose();kit.removeFromParent();kit=null;free();for(const o of stock)o.visible=true;}}};
}
