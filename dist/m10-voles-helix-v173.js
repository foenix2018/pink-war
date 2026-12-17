import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export const HELIX_STAIR_IDS=Object.freeze(['grand-escalier','rampe-est']);
export const CENTER_ORIGIN=Object.freeze({x:0,y:0,z:15});
const names=Object.freeze({grand:'Grand escalier HELIX / pierre profilée',east:'Raccord de terrasse HELIX / marches et palier',rails:'Garde-corps HELIX / limons et mains courantes'});
export function attachHelixStairRefit(T,root,{low,env,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='HELIX / volées et palier de la terrasse';group.visible=false;root.add(group);
 const cfg={low,env,fetchImpl,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m10/refit173/'+name+'.glb.gz?v=173',import.meta.url),
  castShadow:m=>!m.transparent&&/pierre|minéral|limon|terrazzo|acier/i.test(m.name)
 };
 const grand=createM08BlenderRefit(T,group,{...cfg,mountOrigin:CENTER_ORIGIN});
 const connected=createM08BlenderRefit(T,group,cfg);
 let readyBoth=false,disposed=false;
 const load=(kit,id,file,limit)=>kit.set(id,{standard:file,compact:file+'-compact',limit});
 const ready=Promise.all([
  load(grand,names.grand,'escalier-central-helix-n10',1_200_000),
  load(connected,names.east,'terrasse-acces-helix-n10',550_000),
  load(connected,names.rails,'garde-corps-voles-helix-n10',850_000)
 ]).then(()=>{
  if(disposed)return false;
  readyBoth=!!(grand.stats()[names.grand]?.loaded&&connected.stats()[names.east]?.loaded&&connected.stats()[names.rails]?.loaded);
  if(!readyBoth){grand.dispose();connected.dispose();}
  group.visible=readyBoth;return readyBoth;
 });
 return {ready,get replacing(){return readyBoth;},
  stats:()=>({replacing:readyBoth,grand:grand.stats()[names.grand]??{loaded:false},
   east:connected.stats()[names.east]??{loaded:false},rails:connected.stats()[names.rails]??{loaded:false}}),
  surface(src){
   if(!readyBoth||!src)return;
   for(const g of [connected.handle(names.east)?.root,connected.handle(names.rails)?.root]){
    g?.traverse(o=>{const m=o.material;if(!m||!/terrazzo|pierre|minéral/i.test(m.name))return;
     if(!m.normalMap){m.normalMap=src.normalMap;m.normalScale?.set(.48,.48);}
     m.roughnessMap=src.roughnessMap;m.needsUpdate=true;
    });
   }
  },
  dispose(){disposed=true;grand.dispose();connected.dispose();group.removeFromParent();}
 };
}
