// Streamed materials only: retain every material and texture still referenced by
// the live scene (including baked shadow layers, reflected meshes and patina clones).
// The caller runs this once a completed zone transition is quiescent.
export function releaseM17ColdCache({root,matCache,patinaMaterials,texCache,textures}){
 const live=new Set();
 root.traverse(o=>{for(const m of [o.material,o.customDepthMaterial,o.customDistanceMaterial]){
  if(Array.isArray(m)){for(const a of m)if(a)live.add(a);}else if(m)live.add(m);
 }});
 // A retained patina clone still uses its source factory entry on a later zone.
 for(const [base,layer] of patinaMaterials)if(live.has(layer))live.add(base);
 let mats=0,maps=0,texels=0;const freed=new Set();
 for(const [base,layer] of patinaMaterials)if(!live.has(layer)){
  patinaMaterials.delete(base);if(!freed.has(layer)){freed.add(layer);layer.dispose();mats++;}
 }
 for(const [key,m] of matCache)if(!live.has(m)){
  matCache.delete(key);if(!freed.has(m)){freed.add(m);m.dispose();mats++;}
 }
 const liveTextures=new Set();
 function addTexture(t){if(t?.isTexture)liveTextures.add(t);else if(Array.isArray(t))for(const a of t)addTexture(a);}
 addTexture(root.background);addTexture(root.environment);
 // Track textures of all active scene materials, even non-cache clones.
 for(const m of [...live,...matCache.values(),...patinaMaterials.values()]){
  for(const t of Object.values(m))addTexture(t);
  for(const u of Object.values(m.uniforms||{}))addTexture(u?.value);
 }
 for(const [key,t] of texCache)if(!liveTextures.has(t)){
  texCache.delete(key);if(!freed.has(t)){
   const image=t.image;texels+=(image?.width||0)*(image?.height||0);freed.add(t);t.dispose();maps++;
  }
 }
 // Remove references from the global owner list too; env/sky maps were never in texCache.
 for(let i=textures.length-1;i>=0;i--)if(freed.has(textures[i]))textures.splice(i,1);
 return {mats,maps,texels};
}
