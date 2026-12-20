import {loadAegisAssemblyKit} from './aegis-workshop-blender.js?v=assembly-1';
import {REFUGE_STRUCTURE} from './aegis-refuge-layout.js?v=etages-refuge-forum-2-raccords-3';
const post='landing-post',span='landing-span';
const finishes=['Steel','Graphite','Zinc'];
export const LANDING_BYTES=39988;
export const AEGIS_RAILS=Object.freeze(REFUGE_STRUCTURE.filter(a=>a.kind==='rail'));
export function loadAegisLandingKit(read){
 return loadAegisAssemblyKit({url:new URL('./assets/aegis-blender/landings.glb.gz',import.meta.url),size:LANDING_BYTES,names:[post,span],finishes},read);
}
export function landingRailPoses(a){
 const alongX=a.w>=a.d,length=Math.max(a.w,a.d),segments=Math.max(1,Math.ceil(length/1.76)),r=alongX?0:-Math.PI/2;
 const pose=(name,u,scale=1)=>({name,x:a.x+(alongX?u:0),y:a.y,z:a.z+(alongX?0:u),r,scale});
 return [pose(span,0,length),...Array.from({length:segments+1},(_,i)=>pose(post,(i/segments-.5)*length))];
}
export function mountAegisLandings(T,root,kit,materials,low){
 if(!kit)return null;
 const all=new T.Group();all.name='AEGIS / garde-corps des paliers';
 const result={rails:AEGIS_RAILS.length,posts:0,batches:0,triangles:0,geometries:[]};
 const scopes=new Map();
 for(const a of AEGIS_RAILS){
  const key=a.y;
  if(!scopes.has(key)){const group=new T.Group();group.name='AEGIS / coursive '+key;all.add(group);scopes.set(key,{group,list:[]});}
  const {group,list}=scopes.get(key);
  for(const p of landingRailPoses(a)){
   const n=new T.Group();n.position.set(p.x,p.y,p.z);n.rotation.y=p.r;n.scale.x=p.scale;group.add(n);
   list.push([p.name,n]);if(p.name===post)result.posts++;
  }
 }
 try{
  for(const {group,list} of scopes.values()){
   const p=kit.mount(T,group,list,materials,{low});
   result.batches+=p.batches;result.triangles+=p.triangles;result.geometries.push(...p.geometries);
   for(const [,n] of list)n.removeFromParent();
  }
  root.add(all);return result;
 }catch{
  for(const g of result.geometries)g.dispose();
  return null;
 }
}
