export const RELAY_CRANE_URL=new URL('./assets/m20/relais-portique.glb?v=blender-portique-1',import.meta.url).href;
// Only the overhead rail and its parked carriage are replaced. Floor parts and light remain stock.
export const relayCraneAnchor=machine=>[machine.x,machine.y,machine.z];
export function loadRelayCrane(root,machine,legacy,loader){
 let cancelled=false,kit=null,release;
 return {ready:Promise.resolve().then(()=>loader.loadAsync(RELAY_CRANE_URL)).then(({scene})=>{
  const geometry=new Set(),mats=new Set(),tex=new Set();
  scene.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;geometry.add(o.geometry);
   for(const m of [].concat(o.material)){mats.add(m);for(const v of Object.values(m))if(v?.isTexture)tex.add(v);}
  }});
  const cleanup=()=>{for(const t of tex)t.dispose();for(const m of mats)m.dispose();for(const g of geometry)g.dispose();};
  if(cancelled||!geometry.size){cleanup();return false;}
  scene.name='N20 • Rail de maintenance du relais / Blender';
  scene.position.set(...relayCraneAnchor(machine));
  root.add(scene);kit=scene;release=cleanup;
  if(legacy)legacy.visible=false;
  return true;
 }).catch(()=>false),loaded:()=>!!kit,dispose(){
  cancelled=true;
  if(kit){kit.removeFromParent();kit=null;release();if(legacy)legacy.visible=true;}
 }};
}
