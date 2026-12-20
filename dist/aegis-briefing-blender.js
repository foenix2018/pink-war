import {loadAegisAssemblyKit} from './aegis-workshop-blender.js?v=assembly-1';
import {REFUGE_STRUCTURE} from './aegis-refuge-layout.js?v=refuge-versant-v1';
export const BRIEFING_BYTES=335444;
export const BRIEFING_PROPS=Object.freeze(REFUGE_STRUCTURE.filter(a=>/^briefing-(?:table|banc-[0-2])$/.test(a.id)));
const names=['briefing-bench','briefing-map'];
const finishes=['Steel','Graphite','SlateEnamel','EdgeTrim','Walnut','Felt','MapGround','MapWater','MapStreets','MapMarkers'];
export function loadAegisBriefingKit(read){
 return loadAegisAssemblyKit({url:new URL('./assets/aegis-blender/briefing.glb.gz',import.meta.url),size:BRIEFING_BYTES,names,finishes},read);
}
export function mountAegisBriefing(T,root,kit,materials,low,{tableMaterials=null}={}){
 if(!kit)return null;
 const target=tableMaterials?new T.Group():root;
 const anchors=BRIEFING_PROPS.map(a=>{const n=new T.Group();n.position.set(a.x,a.y,a.z);target.add(n);return [a.kind==='bench'?names[0]:names[1],n];});
 let bench=null;
 try{
  if(!tableMaterials)return kit.mount(T,target,anchors,materials,{low});
  bench=kit.mount(T,target,anchors.filter(a=>a[0]===names[0]),materials,{low});
  const table=kit.mount(T,target,anchors.filter(a=>a[0]===names[1]),{...materials,...tableMaterials},{low});
  target.name='Briefing · table noire et bancs';root.add(target);
  return {assemblies:bench.assemblies+table.assemblies,batches:bench.batches+table.batches,
   triangles:bench.triangles+table.triangles,geometries:[...bench.geometries,...table.geometries]};
 }catch{bench?.geometries.forEach(g=>g.dispose());return null;}
 finally{for(const [,node] of anchors)node.removeFromParent();}
}
