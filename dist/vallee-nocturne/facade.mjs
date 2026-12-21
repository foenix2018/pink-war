const LEGACY_FACADE=/^04 Convergence\s/;
// Native game coordinates: Blender X, Z, −Y. This module is independent of the level renderer.
export function replaceValleyFacade(scene,valleyRoot,buildingRoot){
 if(!scene?.add||!valleyRoot?.traverse||!buildingRoot?.isObject3D)throw new TypeError('Décors de la vallée et du bâtiment attendus.');
 const legacy=[];
 valleyRoot.traverse(o=>{if(o.isMesh&&LEGACY_FACADE.test(o.userData?.name??o.name))legacy.push(o);});
 if(!legacy.length)throw Error('Façade provisoire de Convergence introuvable.');
 buildingRoot.name='Convergence • bâtiment extérieur';
 buildingRoot.position.set(0,0,0);
 scene.add(buildingRoot);
 for(const o of legacy)o.removeFromParent();
 scene.updateMatrixWorld(true);
 return {root:buildingRoot,replaced:legacy.length};
}
// Call after the valley GLB is in the scene. The provisional front is kept if the new asset cannot load.
// Input can be a single gzip GLB URL or a series of consecutive .bin chunks (same gzip bytes).
export async function installValleyBuilding(scene,valleyRoot,loader,assets=[new URL('./convergence-facade.glb.gz',import.meta.url)]){
 const urls=Array.isArray(assets)?assets:[assets];
 if(!urls.length)throw Error('Aucun lot du bâtiment extérieur.');
 const parts=await Promise.all(urls.map(async url=>{
  const result=await fetch(url);
  if(!result.ok)throw Error('Bâtiment de Convergence inaccessible : '+result.status);
  return result.arrayBuffer();
 }));
 let buf=new Uint8Array(parts[0]);
 const gzip=buf[0]===31&&buf[1]===139;
 const brotliOrInvalid=!gzip&&!(buf[0]===0x67&&buf[1]===0x6c&&buf[2]===0x54&&buf[3]===0x46);
 if(brotliOrInvalid)throw Error('Format du bâtiment de Convergence inconnu.');
 const packed=new Blob(parts);
 const decoded=gzip?await new Response(packed.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():await packed.arrayBuffer();
 const gl=await loader.parseAsync(decoded,'');
 return replaceValleyFacade(scene,valleyRoot,gl.scene);
}
