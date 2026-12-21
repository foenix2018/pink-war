export const GALLERY_ASSET_URL=new URL('./assets/m20/memoires-galerie-complete.glb?v=blender-memoires-galerie-1',import.meta.url).href;

// Validate the six skinned posts against the layout; on a layout change,
// keep both the old shell and the old supports instead of hiding any collider.
export function memoryGallerySupportsMatch(link,posts){
 if(!link||!Array.isArray(posts)||posts.length!==6)return false;
 return [-13,-4,5].every(x=>[-5.7,5.7].every(z=>posts.some(p=>
  p.id?.startsWith('post-link-3-')&&Math.abs(p.x-link.x-x)<.001&&Math.abs(p.z-link.z-z)<.001
  &&p.y===link.height&&p.w===.85&&p.d===.85)));
}

// Only swap the shell and its six validated supports. Deck surfacing is
// visual; light positions, collision and thresholds stay authoritative.
export function loadMemoryGallery(root,plan,stock,loader,supports,posts){
 if(!loader||!plan||plan.link.w!==80||plan.link.d!==14||plan.stations.length!==6||!supports||!memoryGallerySupportsMatch(plan.link,posts))return null;
 let stopped=false,loaded=null,release=()=>{};
 const ready=Promise.resolve().then(()=>stopped?null:loader.loadAsync(GALLERY_ASSET_URL)).then(glb=>{
  if(!glb?.scene)return false;
  const {scene}=glb,geometry=new Set(),mats=new Set(),textures=new Set();
  scene.traverse(o=>{if(!o.isMesh)return;
   o.receiveShadow=true;o.castShadow=false;o.userData.noWorldShadow=true;geometry.add(o.geometry);
   for(const mat of [].concat(o.material||[])){
    mats.add(mat);for(const q of Object.values(mat))if(q?.isTexture)textures.add(q);
   }
  });
  const clean=()=>{for(const t of textures)t.dispose();for(const m of mats)m.dispose();for(const g of geometry)g.dispose();};
  if(stopped||geometry.size!==4){clean();return false;}
  scene.name='N20 • Galerie des mémoires / Blender';
  scene.position.set(plan.link.x,plan.y,plan.link.z);root.add(scene);
  loaded=scene;release=clean;for(const o of stock)o.visible=false;supports.visible=false;
  return true;
 }).catch(()=>false);
 return {ready,loaded:()=>!!loaded,dispose(){
  stopped=true;loaded?.removeFromParent();loaded=null;release();release=()=>{};
  for(const o of stock)o.visible=true;supports.visible=true;
 }};
}
