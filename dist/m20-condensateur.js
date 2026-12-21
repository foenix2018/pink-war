export const CONDENSER_URL=new URL('./assets/m20/condensateur-n20.glb?v=blender-1',import.meta.url).href;
const loadAsset=(url)=>import('./vendor/addons/loaders/GLTFLoader.js').then(({GLTFLoader})=>new GLTFLoader().loadAsync(url));
function release(node){
 const geos=new Set(),mats=new Set(),tex=new Set();
 node?.traverse(o=>{if(!o.isMesh)return;if(o.geometry)geos.add(o.geometry);
 for(const m of [].concat(o.material??[])){mats.add(m);for(const q of Object.values(m))if(q?.isTexture)tex.add(q);}});
 for(const q of tex)q.dispose();for(const q of mats)q.dispose();for(const q of geos)q.dispose();
}
export function loadM20Condenser(root,{x,y,z},fallback,load=loadAsset){
 let kit=null,cancelled=false;
 const ready=Promise.resolve().then(()=>load(CONDENSER_URL)).then(({scene})=>{
  let mesh=0;scene.traverse(o=>{if(!o.isMesh)return;mesh++;o.receiveShadow=true;o.castShadow=false;});
  if(cancelled||!mesh){release(scene);return false;}
  scene.name='M20 / Condensateur de toiture / Blender';scene.position.set(x,y,z);
  root.add(scene);kit=scene;for(const o of fallback)o.visible=false;
  return true;
 }).catch(()=>false);
 return {ready,loaded:()=>!!kit,dispose(){
  cancelled=true;if(kit){kit.removeFromParent();release(kit);kit=null;}
  for(const o of fallback)o.visible=true;
 }};
}
