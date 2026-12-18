import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export function attachVigie199(T,root,{low,env,M}={}){
 const group=new T.Group();group.name='M11 / Local de surveillance';root.add(group);
 const kit=createM08BlenderRefit(T,group,{low,env,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m11/refit200/'+name+'.glb.gz?v=200',import.meta.url),
  castShadow:m=>!low&&/^acier|^beton/.test(m.name)});
 const id='Surveillance ORDRE / local';
 const ready=kit.set(id,{standard:'poste-surveillance-v200',compact:'poste-surveillance-v200-compact',limit:730_000});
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
