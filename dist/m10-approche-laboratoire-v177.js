import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export const HELIX_LAB_CRATE=Object.freeze({x:-23,y:12,z:-44});
export const isHelixLabCrate=o=>o.kind==='crate'&&o.x===HELIX_LAB_CRATE.x&&o.y===HELIX_LAB_CRATE.y&&o.z===HELIX_LAB_CRATE.z;
const A='Approche laboratoire HELIX / seuil et platelage',B='Caisse de matériel de laboratoire';
export function mountHelixLabApproach(T,root,{low,env,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='HELIX / entrée ouest du laboratoire';root.add(group);
 const cfg={low,env,fetchImpl,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m10/refit177/'+name+'.glb.gz?v=177',import.meta.url),
  castShadow:m=>!m.transparent&&/acier|zinc|structure|inox/i.test(m.name)&&!low
 };
 const main=createM08BlenderRefit(T,group,cfg),crate=createM08BlenderRefit(T,group,{...cfg,mountOrigin:HELIX_LAB_CRATE});
 const stable=(file,limit)=>({standard:file,compact:file+'-compact',limit});
 const ready=Promise.all([main.set(A,stable('approche-laboratoire-helix-n10',575_000)),crate.set(B,stable('caisse-analyse-helix-n10',415_000))]);
 return {ready,get crateReady(){return !!crate.handle(B);},
  surface(deck,metal){
   for(const kit of [main.handle(A),crate.handle(B)])kit?.root.traverse(o=>{
    const m=o.material;if(!m?.normalScale)return;
    const source=/dalles/i.test(m.name)?deck:/acier|inox|zinc|alu/i.test(m.name)?metal:null;
    if(!source)return;
    if(/dalles/i.test(m.name))m.map??=source.map;
    m.normalMap??=source.normalMap;m.roughnessMap??=source.roughnessMap;m.normalScale.set(.21,.21);m.needsUpdate=true;
   });
  },
  stats:()=>({architecture:main.stats()[A]??{loaded:false},crate:crate.stats()[B]??{loaded:false}}),
  dispose(){main.dispose();crate.dispose();group.removeFromParent();}
 };
}
