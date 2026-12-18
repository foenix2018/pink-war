import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
import {aegisPlateFace} from './aegis-wayfinding.js?v=1';
import {bindBridgeSteel243} from './m12-bridge-light-v243.js?v=243';
export const isCivilQuay244=([x,z])=>(x===70&&z===30)||(x===102&&z===25);
export const CIVIL_QUAY_FACES_244=Object.freeze([
 {x:70,z:30,v:3,sign:1,title:'LOGISTIQUE',subtitle:'SECOURS · MATÉRIEL',accent:'#dab179'},
 {x:102,z:25,v:3.5,sign:-1,title:'EMBARQUEMENT',subtitle:'ACCUEIL · RASSEMBLEMENT AEGIS',accent:'#a6cdd6'}
]);
export function mountM12CivilQuay244(T,parent,M,{compact,legacy,light,fallbackPlaque,steelReady=Promise.resolve({})}){
 const root=new T.Group();root.name='N12 / Bâtiments du quai civil';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m12/refit244/'+name+'.glb.gz?v=244',import.meta.url),castShadow:()=>false});
 const key='quai civil',sources=[],plaques=[];let disposed=false;
 const ready=Promise.all([kit.set(key,{standard:'quai-civil-v244',compact:'quai-civil-v244-compact',limit:240_000}),steelReady]).then(([,steel])=>{
  const handle=kit.handle(key);if(disposed)return;
  if(!handle?.root){
   if(fallbackPlaque){const p=fallbackPlaque;
    const face=aegisPlateFace(T,{title:p.title,subtitle:p.sub,w:p.w,h:p.h,low:compact});
    face.position.set(p.x,p.y,p.z);face.rotation.y=p.yaw;legacy.add(face);plaques.push(face);
    const plate=new T.Mesh(new T.BoxGeometry(p.w+.06,p.h+.05,.129),M.steel);
    plate.rotation.y=p.yaw;plate.position.set(p.x-Math.sin(p.yaw)*.066,p.y,p.z-Math.cos(p.yaw)*.066);
    legacy.add(plate);
   }
   return;
  }
  handle.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;const m=o.material;
   if(/Verre/.test(m.name)){
    m.transparent=true;m.opacity=.24;m.depthWrite=false;m.forceSinglePass=true;m.side=T.DoubleSide;
   }else if(/Beton/.test(m.name)){
    m.map=M.concrete.map;m.emissiveMap=m.map;m.normalMap=M.concrete.normalMap;m.normalScale?.set(.67,.56);
   }else if(!/Opaline/.test(m.name)){
    m.map=M.steel.map;m.normalMap=M.steel.normalMap;m.roughnessMap=M.steel.roughnessMap;
    bindBridgeSteel243(m,steel);
   }
   m.needsUpdate=true;
  });
  for(const s of CIVIL_QUAY_FACES_244){
   const face=aegisPlateFace(T,{title:s.title,subtitle:s.subtitle,w:2.22,h:.47,accent:s.accent,low:compact});
   face.rotation.y=s.sign*Math.PI/2;face.position.set(s.x+s.sign*(s.v-.148),8.43,s.z);root.add(face);plaques.push(face);
   for(const u of [-.76,.76])sources.push(light(s.x+s.sign*(s.v-.169),7.04,s.z+s.sign*u,0xffcf9e,27,6.7));
   sources.push(light(s.x+s.sign*(s.v-1.11),6.70,s.z,0xffdeb6,23,5.6));
  }
  legacy.visible=false;
 });
 return {ready,stats:()=>({...kit.stats()[key],fallback:legacy.visible,lights:sources.length,plaques:plaques.length}),dispose(){
  disposed=true;kit.dispose();for(const p of plaques){p.removeFromParent();p.material.map.dispose();p.material.dispose();p.geometry.dispose();}
  for(const s of sources)s.intensity=0;root.removeFromParent();
 }};
}
