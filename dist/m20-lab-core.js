export const LAB_CORE_URL = new URL('./assets/m20/convergence-coeur.glb?v=blender-coeur-1',import.meta.url).href;
const loadAsset=(url)=>import('./vendor/addons/loaders/GLTFLoader.js').then(({GLTFLoader})=>new GLTFLoader().loadAsync(url));

function resources(scene){
 const geometry=new Set(),materials=new Set(),textures=new Set();
 scene?.traverse(o=>{if(!o.isMesh)return;geometry.add(o.geometry);
 for(const m of [].concat(o.material||[])){materials.add(m);for(const q of Object.values(m))if(q?.isTexture)textures.add(q);}});
 return {materials,dispose(){for(const q of textures)q.dispose();for(const q of materials)q.dispose();for(const q of geometry)q.dispose();}};
}

export function loadLabCore(root,anchor,fallback,flow,load=loadAsset){
 let kit=null,owned=null,disposed=false,channels=[];
 function sync(){for(const [target,key] of channels)target.emissiveIntensity=flow[key].emissiveIntensity;}
 const ready=Promise.resolve().then(()=>disposed?null:load(LAB_CORE_URL)).then(glb=>{
  if(!glb?.scene)return false;
  const {scene}=glb,bag=resources(scene),next=[];
  for(const mat of bag.materials){if(mat.name==='FlowPink'||mat.name==='FlowBlue'){
   next.push([mat,mat.name==='FlowPink'?'pink':'blue']);mat.toneMapped=false;
  }}
  if(disposed||!next.some(x=>x[1]==='pink')||!next.some(x=>x[1]==='blue')){bag.dispose();return false;}
  scene.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;o.userData.noWorldShadow=true;}});
  scene.name='M20 / Cœur de CONVERGENCE / Blender';scene.position.set(anchor.x,0,anchor.z);
  owned=bag;kit=scene;channels=next;sync();root.add(kit);
  for(const o of fallback)o.visible=false;
  return true;
 }).catch(()=>false);
 return {ready,sync,loaded:()=>!!kit,dispose(){
  disposed=true;kit?.removeFromParent();owned?.dispose();owned=null;kit=null;channels=[];
  for(const o of fallback)o.visible=true;
 }};
}
