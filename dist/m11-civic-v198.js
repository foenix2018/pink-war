import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export function attachCivic198(T,root,{low,env,M}={}){
 const group=new T.Group();group.name='M11 / Voirie du quartier civil';root.add(group);
 const kit=createM08BlenderRefit(T,group,{low,env,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m11/refit198/'+name+'.glb.gz?v=198',import.meta.url),
  castShadow:m=>!low&&/^acier|^beton/.test(m.name)});
 const id='Quartier civil / voirie';
 const ready=kit.set(id,{standard:'voirie-civile-v198',compact:'voirie-civile-v198-compact',limit:730_000});
 return {ready,get replacing(){return !!kit.handle(id);},stats:()=>kit.stats()[id]??{loaded:false},
  surface(){
   kit.handle(id)?.root.traverse(o=>{
    const m=o.material;if(!m?.normalScale)return;
    const floor=/^asphalte|^pierre|^beton/.test(m.name),src=m.name.startsWith('asphalte')?M.yardAsphalt:m.name.startsWith('pierre')?M.yardConcrete:m.name.startsWith('acier')?M.steel:m.name.startsWith('beton')?M.yardConcrete:null;
    if(!src)return;
    if(floor)m.map??=src.map;
    m.normalMap??=src.normalMap;if(!m.name.startsWith('asphalte'))m.roughnessMap??=src.roughnessMap;
    m.normalScale.set(m.name.startsWith('asphalte')?.52:.32,m.name.startsWith('asphalte')?.44:.26);
    m.needsUpdate=true;
   });
  },dispose(){kit.dispose();group.removeFromParent();}
 };
}
