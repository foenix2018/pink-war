export const WATCH_ROOF_URL=new URL('./assets/m20/veille-enveloppes.glb?v=blender-enveloppes-1',import.meta.url).href;
export function loadWatchRoofSkins(root,legacy,loader){
 let cancelled=false,kit=null,release;
 return {ready:Promise.resolve().then(()=>loader.loadAsync(WATCH_ROOF_URL)).then(({scene})=>{
  const geometry=new Set(),mats=new Set(),tex=new Set();
  scene.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;o.userData.noWorldShadow=true;geometry.add(o.geometry);
   for(const m of [].concat(o.material)){mats.add(m);for(const v of Object.values(m))if(v?.isTexture)tex.add(v);}
  }});
  const cleanup=()=>{for(const t of tex)t.dispose();for(const m of mats)m.dispose();for(const g of geometry)g.dispose();};
  if(cancelled||geometry.size!==4){cleanup();return false;}
  scene.name='N20 • quatre toitures techniques / Blender';
  root.add(scene);kit=scene;release=cleanup;
  if(legacy)legacy.visible=false;
  return true;
 }).catch(()=>false),loaded:()=>!!kit,dispose(){
  cancelled=true;
  if(kit){kit.removeFromParent();kit=null;release();if(legacy)legacy.visible=true;}
 }};
}
