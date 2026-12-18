import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
import {bindBridgeSteel243} from './m12-bridge-light-v243.js?v=243';
export const isQuayTower251=([x,z,y,h])=>x===129&&z===42&&y===4&&h===7;
export function mountQuayTower251(T,parent,M,{compact,legacyTower,light,steelReady,reflectionReady,reflectionMap}){
 const root=new T.Group();root.name='N12 / Vigie du quai final';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m12/refit251/'+name+'.glb.gz?v=251',import.meta.url),castShadow:()=>false});
 const key='vigie quai final';let disposed=false,fallback=false,source=null,panes=0;
 const model=kit.set(key,{standard:'vigie-quai-v251',compact:'vigie-quai-v251-compact',limit:32000},()=>{
  if(!disposed){fallback=true;legacyTower(root);}
 });
 const ready=Promise.all([model,steelReady,Promise.resolve().then(reflectionReady)]).then(([,steel])=>{
  if(disposed)return;const handle=kit.handle(key);if(!handle?.root)return;
  handle.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;const m=o.material;
   if(/Verre/.test(m.name)){
    panes+=o.geometry.index?.count/6||o.geometry.attributes.position.count/6;
    m.transparent=true;m.opacity=.26;m.depthWrite=false;m.forceSinglePass=true;m.side=T.DoubleSide;
    m.envMap=reflectionMap?.()||null;m.envMapIntensity=compact?.35:.48;
   }else if(/Beton/.test(m.name)){
    const c=M.concrete;m.map=c.map;m.emissiveMap=c.map;m.normalMap=c.normalMap;m.roughnessMap=c.roughnessMap;m.normalScale?.set(.49,.43);
   }else if(!/Opaline/.test(m.name)){
    m.map=M.steel.map;m.normalMap=M.steel.normalMap;m.roughnessMap=M.steel.roughnessMap;bindBridgeSteel243(m,steel);
   }
   m.needsUpdate=true;
  });
  source=light(127.46,12.40,42,0xffd5a5,21,5.5);
 });
 return {ready,stats:()=>({...kit.stats()[key],fallback,emitters:source?1:0,panes}),dispose(){
  disposed=true;if(source)source.intensity=0;kit.dispose();root.removeFromParent();
 }};
}
