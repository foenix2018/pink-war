// Read-only gallery adapters for the very same Blender GLBs used in the refuge.
// No flight AI, patrol, dock controls, dialogue, scanner or combat is mounted.
export const REFUGE_SPHERES=Object.freeze({
 'LE-0':Object.freeze({asset:'./assets/hideout/le0-planque.glb.gz?v=atlas-v3-1',body:'LE0_Body',rotor:'LE0_Turbine',shutter:'LE0_Shutter',speed:10.5,source:'LE-0 · Léo · modèle Blender V3 de la planque · propulsion à turbine'}),
 'ZOZ-0':Object.freeze({asset:'./assets/hideout/zoz-planque.glb.gz',rotor:'ZOZ_Turbine',shutter:'ZOZ_Iris',scale:.31,speed:17,source:'ZOZ-0 · Zozo · modèle Blender de surveillance de la planque · propulsion à turbine'})
});
export const isRefugeSphere=name=>Object.hasOwn(REFUGE_SPHERES,name);
async function readGLB(url,fetchImpl){
 const response=await fetchImpl(url);
 if(!response.ok)throw Error('Modèle du refuge indisponible ('+response.status+')');
 let bytes=new Uint8Array(await response.arrayBuffer());
 if(bytes[0]===31&&bytes[1]===139){
  if(globalThis.DecompressionStream)bytes=new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  else bytes=(await import('./vendor/fflate.module.js')).gunzipSync(bytes);
 }
 return bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
}
function releaseOwned(root){
 const geometries=new Set(),materials=new Set(),textures=new Set();
 root?.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of [].concat(o.material||[])){if(!m)continue;materials.add(m);for(const value of Object.values(m))if(value?.isTexture)textures.add(value);}});
 for(const t of textures)t.dispose();
 for(const m of materials)m.dispose();
 for(const g of geometries)g.dispose();
 root?.removeFromParent();
}
export async function createGalleryRefugeSphere(T,name,{fetchImpl=globalThis.fetch,parseModel=null}={}){
 const spec=REFUGE_SPHERES[name];if(!spec)return null;
 const buffer=await readGLB(new URL(spec.asset,import.meta.url),fetchImpl);
 const gltf=parseModel?await parseModel(buffer):await (async()=>{const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');return new GLTFLoader().parseAsync(buffer,'');})();
 const asset=gltf.scene;
 if(!asset?.getObjectByName)throw Error(name+' · GLB invalide');
 const body=spec.body?asset.getObjectByName(spec.body):asset,rotor=body?.getObjectByName(spec.rotor),shutter=body?.getObjectByName(spec.shutter);
 if(!body||!rotor||!shutter){releaseOwned(asset);throw Error(name+' · modèle incomplet');}
 const root=new T.Group();root.name=name+' / modèle natif du refuge';root.userData.refugeSphere=name;
 // Exactly the refuge's neutral flying pose. The LE-0 dock stays in the detached asset.
 if(spec.body){body.position.set(0,0,0);body.rotation.y=0;}else body.scale.setScalar(spec.scale);
 root.add(body);
 shutter.traverse(o=>{const i=o.morphTargetDictionary?.Closed;if(Number.isInteger(i)&&o.morphTargetInfluences)o.morphTargetInfluences[i]=0;});
 let disposed=false;
 const animate=(_t,dt)=>{if(!disposed)rotor.rotation.y=(rotor.rotation.y+Math.max(0,Math.min(.1,Number(dt)||0))*spec.speed)%(Math.PI*2);};
 return {root,front:false,source:spec.source,animate,dispose(){if(disposed)return;disposed=true;root.removeFromParent();if(spec.body)asset.add(body);releaseOwned(asset);root.clear();}};
}
