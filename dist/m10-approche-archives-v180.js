import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export const HELIX_ARCHIVE_MARKER=Object.freeze({x:24,y:12.028,z:-60});
export const isHelixArchiveMarker=o=>o.kind==='barrier'&&o.x===24&&o.y===12&&o.z===-60;
const A='Raccord et seuil des archives est',B='Séparateur de circulation des archives';
export function mountArchiveApproach(T,root,{low,env,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='HELIX / seuil et liaison des archives est';root.add(group);
 const cfg={low,env,fetchImpl,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m10/refit180/'+name+'.glb.gz?v=180',import.meta.url),
  castShadow:m=>!m.transparent&&/acier|zinc|structure|inox/i.test(m.name)&&!low
 };
 const main=createM08BlenderRefit(T,group,cfg),marker=createM08BlenderRefit(T,group,{...cfg,mountOrigin:HELIX_ARCHIVE_MARKER});
 const choose=(file,limit)=>({standard:file,compact:file+'-compact',limit});
 const ready=Promise.all([main.set(A,choose('approche-archives-helix-n10',580_000)),marker.set(B,choose('separateur-archives-helix-n10',510_000))]);
 return {ready,get markerReady(){return !!marker.handle(B);},
  surface(deck,metal){
   for(const kit of [main.handle(A),marker.handle(B)])kit?.root.traverse(o=>{
    const m=o.material;if(!m?.normalScale)return;
    const source=/mineral/i.test(m.name)?deck:/acier|inox|zinc|alu/i.test(m.name)?metal:null;
    if(!source)return;
    if(/mineral/i.test(m.name))m.map??=source.map;
    m.normalMap??=source.normalMap;m.roughnessMap??=source.roughnessMap;m.normalScale.set(.19,.19);m.needsUpdate=true;
   });
  },
  stats:()=>({approach:main.stats()[A]??{loaded:false},marker:marker.stats()[B]??{loaded:false}}),
  dispose(){main.dispose();marker.dispose();group.removeFromParent();}
 };
}
