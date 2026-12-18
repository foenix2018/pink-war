import {lensQuay250} from './m12-quai-matieres-v250.js?v=250';
import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
import {aegisPlateFace} from './aegis-wayfinding.js?v=1';
import {bindBridgeSteel243} from './m12-bridge-light-v243.js?v=243';
export const isFinalHall245=([x,z])=>x===121&&z===41;
export const finalHallStatus245=(extraction,evacuation)=>evacuation?'closed':extraction?'ready':'waiting';
export function mountM12FinalHall245(T,parent,M,{compact,legacy,light,fallbackPlaque,steelReady=Promise.resolve({}),quayReady=Promise.resolve({})}){
 const root=new T.Group();root.name='N12 / Halle du quai final';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m12/refit249/'+name+'.glb.gz?v=249',import.meta.url),castShadow:()=>false});
 const key='halle quai final',sources=[],plaques=[],indicators=[];let disposed=false,extraction=false,evacuation=false,status='waiting';
 function sync(){
  status=finalHallStatus245(extraction,evacuation);
  const c=status==='ready'?0x71e6ce:status==='closed'?0x555c69:0xe7a966;
  for(const m of indicators){m.color.setHex(c);m.emissive.setHex(c);m.emissiveIntensity=status==='closed'?.10:.56;}
 }
 function plaque(p,target){
  const face=aegisPlateFace(T,{title:p.title,subtitle:p.sub,w:p.w,h:p.h,low:compact,accent:'#a6cdd6'});
  face.position.set(p.x,p.y,p.z);face.rotation.y=p.yaw;target.add(face);plaques.push(face);
 }
 const ready=Promise.all([kit.set(key,{standard:'halle-cintree-v249',compact:'halle-cintree-v249-compact',limit:200_000}),steelReady,quayReady]).then(([,steel,quay])=>{
  const handle=kit.handle(key);if(disposed)return;
  if(!handle?.root){if(fallbackPlaque)plaque(fallbackPlaque,legacy);return;}
  handle.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;const m=o.material;
   if(/Verre/.test(m.name)){
    m.transparent=true;m.opacity=.26;m.depthWrite=false;m.forceSinglePass=true;m.side=T.DoubleSide;
   }else if(/Temoin/.test(m.name)){
    m.map=M.steel.map;bindBridgeSteel243(m,steel);indicators.push(m);
   }else if(/Beton/.test(m.name)){
    m.map=M.concrete.map;m.emissiveMap=m.map;m.normalMap=M.concrete.normalMap;m.normalScale?.set(.61,.50);
   }else if(/Opaline/.test(m.name)){
    // Project the diffuser across its narrow width, rather than repeating the steel UVs.
    const pos=o.geometry.attributes.position,U=o.geometry.attributes.uv;
    for(let i=0;i<pos.count;i++){
     const x=pos.getX(i),z=pos.getZ(i),outside=x<119;
     const center=outside?(z<41?39.24:42.56):40.10;
     U.setXY(i,Math.max(0,Math.min(1,(x-(outside?117.48:121.50))/(outside?.12:.15)+.5)),Math.max(0,Math.min(1,(z-center)/(outside?1.08:2.09)+.5)));
    }
    U.needsUpdate=true;lensQuay250(m,quay);
   }else{
    m.map=M.steel.map;m.normalMap=M.steel.normalMap;m.roughnessMap=M.steel.roughnessMap;
    bindBridgeSteel243(m,steel);
   }
   m.needsUpdate=true;
  });
  const sign={title:'QUAI FINAL',sub:'AEGIS · CONTRÔLE DES DÉPARTS',w:2.28,h:.43,x:117.029,y:7.54,z:41,yaw:-Math.PI/2};
  plaque(sign,root);
  for(const z of [39.24,42.56])sources.push(light(117.47,6.98,z,0xffd0a6,23,7.0));
  sources.push(light(121.47,6.84,40.10,0xffe6c3,25,6.0));
  sync();legacy.visible=false;
 });
 return {ready,setMission(id,val){if(id==='extraction')extraction=!!val;else if(id==='evacuation')evacuation=!!val;else return;sync();},
  stats:()=>({...kit.stats()[key],fallback:legacy.visible,lights:sources.length,plaques:plaques.length,status}),dispose(){
   disposed=true;kit.dispose();for(const p of plaques){p.removeFromParent();p.material.map.dispose();p.material.dispose();p.geometry.dispose();}
   for(const s of sources)s.intensity=0;root.removeFromParent();
  }};
}
