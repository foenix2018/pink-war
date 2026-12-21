export const DAWN_PORTAL_URL=new URL('./assets/m20/aube-portail-cadre.glb?v=blender-aube-cadre-1',import.meta.url).href;
export const DAWN_FLANKS_URL=new URL('./assets/m20/aube-jambages.glb?v=blender-aube-jambages-1',import.meta.url).href;
const loadAsset=(url)=>import('./vendor/addons/loaders/GLTFLoader.js').then(({GLTFLoader})=>new GLTFLoader().loadAsync(url));
function release(node){
 const geos=new Set(),mats=new Set(),tex=new Set();
 node?.traverse(o=>{if(!o.isMesh)return;if(o.geometry)geos.add(o.geometry);
 for(const m of [].concat(o.material??[])){mats.add(m);for(const q of Object.values(m))if(q?.isTexture)tex.add(q);}});
 for(const q of tex)q.dispose();for(const q of mats)q.dispose();for(const q of geos)q.dispose();
}
export function loadDawnPortalFrame(root,anchor,fallback,load=loadAsset,{url=DAWN_PORTAL_URL,name='cadre du grand portail de l’Aube'}={}){
 let kit=null,cancelled=false;
 const ready=Promise.resolve().then(()=>load(url)).then(({scene})=>{
  let mesh=0;scene.traverse(o=>{if(!o.isMesh)return;mesh++;o.receiveShadow=true;o.castShadow=false;o.userData.noWorldShadow=true;});
  if(cancelled||!mesh){release(scene);return false;}
  scene.name='M20 / '+name+' / Blender';scene.position.set(...anchor);
  root.add(scene);kit=scene;for(const o of fallback)o.visible=false;
  return true;
 }).catch(()=>false);
 return {ready,loaded:()=>!!kit,dispose(){
  cancelled=true;if(kit){kit.removeFromParent();release(kit);kit=null;}
  for(const o of fallback)o.visible=true;
 }};
}
