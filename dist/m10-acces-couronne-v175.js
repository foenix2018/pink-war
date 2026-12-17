import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export const HELIX_UPPER_STAIRS=Object.freeze(['montee-ouest','montee-est']);
export const upperStairMounts=(z)=>[-28,28].map(x=>({x,y:6,z}));
const stairsName='Volées Couronne haute',portalName='Portiques Couronne haute';
export function attachHelixUpperAccess(T,root,{low,env,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='HELIX / accès à la Couronne haute';root.add(group);
 const kit=createM08BlenderRefit(T,group,{low,env,fetchImpl,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m10/refit175/'+name+'.glb.gz?v=175',import.meta.url),
  castShadow:m=>!m.transparent&&/terrazzo|acier|inox|zinc/i.test(m.name)&&(!low||/terrazzo/i.test(m.name)),
  configureMaterial:m=>{if(/antidérapant/i.test(m.name)){
   m.polygonOffset=true;m.polygonOffsetFactor=-1;m.polygonOffsetUnits=-2;
  }}
 });
 const load=(id,file,limit,z)=>kit.set(id,{standard:file,compact:file+'-compact',limit,placements:upperStairMounts(z)});
 const ready=Promise.all([load(stairsName,'montee-couronne-helix-n10',475_000,-22),
  load(portalName,'portique-couronne-helix-n10',415_000,-21.6)]).then(()=>{
  // Lamps/fields reflect security state in the original runtime, not in this art.
  if(kit.handle(stairsName))kit.handle(stairsName).root.name='HELIX / deux volées instanciées';
  if(kit.handle(portalName))kit.handle(portalName).root.name='HELIX / deux portiques instanciés';
 });
 return {ready,get replacing(){return !!kit.handle(stairsName);},
  surface(stone,metal){for(const key of [stairsName,portalName])kit.handle(key)?.root.traverse(o=>{
   const m=o.material;if(!m?.normalScale)return;
   const source=/terrazzo|pierre|minéral/i.test(m.name)?stone:/acier|inox|zinc|alu/i.test(m.name)?metal:null;
   if(source){m.normalMap??=source.normalMap;m.roughnessMap??=source.roughnessMap;m.normalScale.set(.27,.27);m.needsUpdate=true;}
  });},
  stats:()=>({stairs:kit.stats()[stairsName]??{loaded:false},portal:kit.stats()[portalName]??{loaded:false}}),
  dispose(){kit.dispose();group.removeFromParent();}
 };
}
