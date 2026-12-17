import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
const A='Sas et passerelle du quai est';
export function mountHelixQuai(T,root,{low,env,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='HELIX / seuil et passerelle AEGIS';root.add(group);
 const kit=createM08BlenderRefit(T,group,{low,env,fetchImpl,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m10/refit183/'+name+'.glb.gz?v=183',import.meta.url),
  castShadow:m=>!low&&!m.transparent&&m.name.startsWith('acier')});
 const ready=kit.set(A,{standard:'liaison-quai-helix',compact:'liaison-quai-helix-compact',limit:690_000});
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
