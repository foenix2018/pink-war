import {loadAegisAssemblyKit} from './aegis-workshop-blender.js?v=assembly-1';
import {REFUGE_STAIRS} from './aegis-refuge-layout.js?v=refuge-versant-v1';
const shape='aegis-main-stair';
const finishes=['Steel','Traction','SafetyPaint','Graphite','Fastener'];
export const STAIR_BYTES=366052;
export const AEGIS_STAIR_SHAPE=Object.freeze({width:3.65,steps:27,length:12.2,drop:4.6});
export function loadAegisStairKit(read){
 return loadAegisAssemblyKit({url:new URL('./assets/aegis-blender/stairs.glb.gz',import.meta.url),size:STAIR_BYTES,names:[shape],finishes},read);
}
export function mountAegisStairs(T,root,kit,materials,low){
 if(!kit)return null;
 const matches=(a,b)=>Math.abs(a-b)<1e-6,dims=AEGIS_STAIR_SHAPE;
 if(!REFUGE_STAIRS.every(s=>s.steps===dims.steps&&matches(s.width,dims.width)&&matches(s.z1-s.z0,dims.length)&&matches(s.high-s.low,dims.drop)))return null;
 const all=new T.Group();all.name='AEGIS / escaliers Blender';
 const result={flights:REFUGE_STAIRS.length,batches:0,triangles:0,geometries:[]};
 try{
  for(const s of REFUGE_STAIRS){
   // Each flight retains its own bounding spheres, so the other level can cull it.
   const flight=new T.Group();flight.name=s.id;flight.position.set(s.x,s.high,s.z0);all.add(flight);
   const p=kit.mount(T,flight,[[shape,flight]],materials,{low});
   result.batches+=p.batches;result.triangles+=p.triangles;result.geometries.push(...p.geometries);
  }
  root.add(all);return result;
 }catch{
  for(const g of result.geometries)g.dispose();
  return null;
 }
}
