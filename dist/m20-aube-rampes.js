export const DAWN_RAMP_URL=new URL('./assets/m20/aube-rampes.glb?v=blender-aube-1',import.meta.url).href;
// The authored panel placement is relative to the existing link-7 bridge, not terrain height guesses.
export const dawnRampAnchor=f=>[f.x,f.height,f.z-6.5];
export function loadDawnRamps(root,link,legacy,loader){
 let cancelled=false,kit=null,release;
 return {ready:Promise.resolve().then(()=>loader.loadAsync(DAWN_RAMP_URL)).then(({scene})=>{
  const geometry=new Set(),mats=new Set(),tex=new Set();
  scene.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;geometry.add(o.geometry);
   for(const m of [].concat(o.material)){mats.add(m);for(const v of Object.values(m))if(v?.isTexture)tex.add(v);}
  }});
  const cleanup=()=>{for(const t of tex)t.dispose();for(const m of mats)m.dispose();for(const g of geometry)g.dispose();};
  if(cancelled||!geometry.size){cleanup();return false;}
  scene.name='N20 • Rampes de l’Aube / Blender';
  scene.position.set(...dawnRampAnchor(link));
  root.add(scene);kit=scene;release=cleanup;
  if(legacy)legacy.visible=false;
  return true;
 }).catch(()=>false),loaded:()=>!!kit,dispose(){
  cancelled=true;
  if(kit){kit.removeFromParent();kit=null;release();if(legacy)legacy.visible=true;}
 }};
}
