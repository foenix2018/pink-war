import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export const BASTION_CENTER_FLOOR=Object.freeze({x1:84.090,x2:91.140,z1:-78.71,z2:-47.29});
const A='BASTION / travée centrale';
export function mountBastionCenter(T,root,{low,env,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='HELIX / travée centrale de l’annexe';root.add(group);
 const kit=createM08BlenderRefit(T,group,{low,env,fetchImpl,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m10/refit190/'+name+'.glb.gz?v=190',import.meta.url),
  castShadow:m=>!low&&!m.transparent&&m.name.startsWith('acier')});
 const ready=kit.set(A,{standard:'travee-centrale-bastion',compact:'travee-centrale-bastion-compact',limit:690_000});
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
