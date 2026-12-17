import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
const A='Poste de sûreté / Couronne Est';
export function isHelixSurete(o){
 return (o.kind==='console'&&o.console==='ancrage-est')||(o.kind==='stabilizer'&&o.x===15&&o.z===-52);
}
export function mountHelixSurete(T,root,{low,env,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='HELIX / sortie des archives et poste de sûreté';root.add(group);
 const kit=createM08BlenderRefit(T,group,{low,env,fetchImpl,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m10/refit182/'+name+'.glb.gz?v=182',import.meta.url),
  castShadow:m=>!low&&!m.transparent&&m.name.startsWith('acier')});
 const ready=kit.set(A,{standard:'poste-surete-helix',compact:'poste-surete-helix-compact',limit:550_000});
 return {ready,get replacing(){return !!kit.handle(A);},
  surface(deck,metal){
   kit.handle(A)?.root.traverse(o=>{
    const m=o.material;if(!m?.normalScale)return;
    const floor=m.name.startsWith('mineral');
    const src=floor?deck:m.name.startsWith('acier')?metal:null;
    if(!src)return;
    if(floor)m.map??=src.map;
    m.normalMap??=src.normalMap;m.roughnessMap??=src.roughnessMap;m.normalScale.set(.19,.19);m.needsUpdate=true;
   });
  },
  stats:()=>({kit:kit.stats()[A]??{loaded:false}}),
  dispose(){kit.dispose();group.removeFromParent();}
 };
}
