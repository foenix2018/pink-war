import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
import {createM13BioPortal} from './m13-bio-portal.js';
export const BIO_SEUIL_259='seuil-biolab-v259';
export function createM13BioSeuil259(T,parent,M,room,y,{compact,light,retireLight,frontSign,materialsReady,sky}){
 const root=new T.Group();root.name='N13 / Façade du sas BIO-LAB';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m13/refit259/'+name+'.glb.gz?v=259',import.meta.url),castShadow:()=>false});
 let disposed=false,fallback=null;
 const sources=[],key='sas sud';
 const ready=Promise.all([kit.set(key,{standard:BIO_SEUIL_259,compact:BIO_SEUIL_259+'-compact',limit:76_000}),materialsReady]).then(async()=>{
  if(disposed)return false;
  const handle=kit.handle(key);
  if(!handle?.root){fallback=createM13BioPortal(T,root,M,room,y);await fallback.ready;return false;}
  handle.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;const m=o.material;
   m.side=T.DoubleSide;
   if(/Vitrage/.test(m.name)){
    m.transparent=true;m.opacity=.27;m.depthWrite=false;m.roughness=.22;m.metalness=.22;
    const bg=sky?.(); if(bg?.isTexture){m.envMap=bg;m.envMapIntensity=.48;}
    o.renderOrder=3;m.needsUpdate=true;return;
   }
   const lamp=/Opaline/.test(m.name),concrete=/Beton/.test(m.name);
   const src=concrete?M.concrete:/Graphite/.test(m.name)?M.dark:M.steel;
   if(!lamp){m.map=src.map;m.emissiveMap=src.map;m.normalMap=src.normalMap;m.normalScale?.set(.30,.28);}
   m.roughnessMap=null;m.roughness=lamp?.41:.87;
   if(lamp)m.emissiveIntensity=.9;
   m.needsUpdate=true;
  });
  const sign=frontSign();if(sign){sign.position.y=y+5.148;sign.position.z=room.z+room.d/2+1.106;}
  retireLight.intensity=0;
  const z=room.z+room.d/2+1.10;
  for(const s of [-1,1])sources.push(light(room.x+s*3.86,y+4.14,z,0xdbefff,22,10));
  return true;
 });
 return {ready,stats:()=>({...kit.stats()[key],mode:fallback?'native':'blender',fallback:!!fallback,emitters:sources.length}),dispose(){
  disposed=true;for(const s of sources)s.intensity=0;fallback?.dispose();kit.dispose();root.removeFromParent();
 }};
}
