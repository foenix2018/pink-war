export const DAWN_CANOPY_URL=new URL('./assets/m20/aube-auvent.glb?v=blender-aube-auvent-1',import.meta.url).href;
export function loadDawnCanopy(root,link,stock,loader){
 let cancelled=false,kit=null,release;
 return {ready:Promise.resolve().then(()=>loader.loadAsync(DAWN_CANOPY_URL)).then(({scene})=>{
  const geometry=new Set(),mats=new Set(),tex=new Set();
  scene.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;o.userData.noWorldShadow=true;geometry.add(o.geometry);
   for(const m of [].concat(o.material)){mats.add(m);for(const v of Object.values(m))if(v?.isTexture)tex.add(v);}
  }});
  const cleanup=()=>{for(const t of tex)t.dispose();for(const m of mats)m.dispose();for(const g of geometry)g.dispose();};
  if(cancelled||geometry.size!==1){cleanup();return false;}
  scene.name='N20 • couverture de sortie vers l’Aube / Blender';
  scene.position.set(link.x,link.height,link.z-6.5);
  root.add(scene);kit=scene;release=cleanup;
  for(const o of stock)o.visible=false;
  return true;
 }).catch(()=>false),loaded:()=>!!kit,dispose(){
  cancelled=true;
  if(kit){kit.removeFromParent();kit=null;release();for(const o of stock)o.visible=true;}
 }};
}
