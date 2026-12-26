// P9 only: actual CC0 Poly Haven asset meshes, authored/optimized in Blender.
// Visual replacement is atomic after download; no collision, state, objective or HUD changes.
export const P9_MAINTENANCE_ASSET='p9-maintenance';
const sourceNames=['P9_STORAGE','P9_TOOL_CART','P9_MANIFOLD','P9_POWER_BOX','P9_DIALS'];
function release(g){
 const geometries=new Set(),mats=new Set(),textures=new Set();
 g?.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){mats.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v);}});
 for(const g of geometries)g.dispose();for(const m of mats)m.dispose();for(const t of textures)t.dispose();
}
export async function installP9Maintenance(T,root,{low=false,consoleModel=null}={}){
 let incoming=null;const result={ready:false,variant:low?'compact':'normal',source:'Poly Haven CC0 + Blender',hidden:0,triangles:0,batches:0};
 try{
  // Resolve the original fallback objects exactly, before fetching. Never remove gameplay devices.
  const crates=[],wall=[],manifold=[];
  root.traverse(o=>{
   if(o.name?.startsWith('PW / crate-stack')&&[[-66,46],[-68,27]].some(([x,z])=>Math.abs(o.position.x-x)<.002&&Math.abs(o.position.z-z)<.002))crates.push(o);
   if(o.name?.startsWith('Objets / pompes / '))wall.push(o);
   if(o.name==='PW / pompes / mobilier de service')manifold.push(o);
  });
  const top=consoleModel?.root?.children.find(x=>Math.abs(x.position.y-.818)<.002&&Math.abs(x.position.z-.135)<.002&&Math.abs(x.rotation.x+.64)<.002);
  if(crates.length!==2||wall.length<1||manifold.length!==1||!top)throw Error('Correspondance P9 incomplète; décor original conservé.');
  const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
  const file=low?'p9-maintenance-compact.glb':'p9-maintenance.glb';
  incoming=(await new GLTFLoader().loadAsync(new URL('./assets/m05/obj/'+file,import.meta.url).href)).scene;
  if(!root.parent){release(incoming);incoming=null;return {...result,error:'Monde quitté avant chargement'};}
  const groups=Object.fromEntries(sourceNames.map(n=>[n,incoming.getObjectByName(n)]));
  if(Object.values(groups).some(o=>!o))throw Error('Groupe P9 absent.');
  incoming.name='P9 / équipement authentique CC0';
  incoming.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;o.userData.noWorldShadow=true;result.batches++;result.triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});
  // Gauge faces only. Existing moving needles, status lamps, switch and signage stay in top.
  const dial=groups.P9_DIALS;dial.removeFromParent();top.add(dial);
  root.add(incoming);
  for(const old of [...crates,...wall,...manifold])old.visible=false;
  result.hidden=crates.length+wall.length+manifold.length;result.ready=true;
  return result;
 }catch(error){if(incoming&&!incoming.parent)release(incoming);console.warn('[P9] équipement CC0 indisponible :',error?.message||String(error));return {...result,error:String(error?.message||error)};}
}
