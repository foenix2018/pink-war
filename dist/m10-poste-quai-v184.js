import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export const isWestQuayRail=o=>o.kind==='rail AEGIS'&&o.x===44;
const A='Quai AEGIS / arrivée et poste';
export function mountHelixPosteQuai(T,root,{low,env,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='HELIX / arrivée et service AEGIS';root.add(group);
 const kit=createM08BlenderRefit(T,group,{low,env,fetchImpl,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m10/refit184/'+name+'.glb.gz?v=184',import.meta.url),
  castShadow:m=>!low&&!m.transparent&&m.name.startsWith('acier')});
 const ready=kit.set(A,{standard:'poste-quai-aegis',compact:'poste-quai-aegis-compact',limit:690_000});
 return {ready,get replacing(){return !!kit.handle(A);},
  surface(deck,metal,grip){
   kit.handle(A)?.root.traverse(o=>{
    const m=o.material;if(!m?.normalScale)return;
    const floor=m.name.startsWith('mineral');
    const plated=m.name.includes('caillebotis');
    const src=floor?deck:plated?grip:m.name.startsWith('acier')?metal:null;
    if(!src)return;
    if(floor||plated)m.map??=src.map;
    m.normalMap??=src.normalMap;m.roughnessMap??=src.roughnessMap;m.normalScale.set(.19,.19);m.needsUpdate=true;
   });
  },
  stats:()=>({kit:kit.stats()[A]??{loaded:false}}),
  dispose(){kit.dispose();group.removeFromParent();}
 };
}
