export const DAWN_TERRACE_URL=new URL('./assets/m20/aube-terrasse-complete.glb?v=blender-aube-terrasse-1',import.meta.url).href;
export function loadDawnTerraceDeck(root,floor,stock,loader){
 if(floor?.id!=='sector-8'||floor.w!==44||floor.d!==44)return null;
 let cancelled=false,kit=null,release;
 return {ready:Promise.resolve().then(()=>loader.loadAsync(DAWN_TERRACE_URL)).then(({scene})=>{
  const geometry=new Set(),mats=new Set(),tex=new Set();
  scene.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;o.userData.noWorldShadow=true;geometry.add(o.geometry);
   for(const m of [].concat(o.material)){mats.add(m);for(const v of Object.values(m))if(v?.isTexture)tex.add(v);}
  }});
  const cleanup=()=>{for(const t of tex)t.dispose();for(const m of mats)m.dispose();for(const g of geometry)g.dispose();};
  if(cancelled||geometry.size!==1){cleanup();return false;}
  scene.name='N20 • dallage et drainage de la terrasse / Blender';
  scene.position.set(floor.x,floor.height,floor.z);
  root.add(scene);kit=scene;release=cleanup;
  if(stock)stock.visible=false;
  return true;
 }).catch(()=>false),loaded:()=>!!kit,dispose(){
  cancelled=true;
  if(kit){kit.removeFromParent();kit=null;release();if(stock)stock.visible=true;}
 }};
}
