import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
import {m13CheckpointMode} from './m13-checkpoint-plan.js';
const IDS=new Set(['security-desk','v4-access-1','v4-access-2']);
export const isM13AccessProp253=id=>IDS.has(id);
export function createM13AccessProps253(T,parent,M,{compact,light,props,materialsReady}){
 const root=new T.Group();root.name='N13 / Équipements d’infiltration';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m13/refit253/'+name+'.glb.gz?v=253',import.meta.url),castShadow:()=>false});
 const key='mobilier controle infiltration';let disposed=false,usedFallback=false,source=null,mode='controle';
 const signals=[];
 const ready=Promise.all([kit.set(key,{standard:'controle-infiltration-v253',compact:'controle-infiltration-v253-compact',limit:70000}),materialsReady]).then(()=>{
  const handle=kit.handle(key);if(disposed)return false;
  if(!handle?.root){
   for(const p of props){const o=new T.Mesh(new T.BoxGeometry(p.w,p.h,p.d),M.dark);o.position.set(p.x,p.y+p.h/2,p.z);o.userData.noWorldShadow=true;root.add(o);}
   usedFallback=true;return false;
  }
  handle.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;const m=o.material;
   const source=/Graphite|Verre/.test(m.name)?M.dark:M.steel;
   m.map=source.map;m.emissiveMap=source.map;m.normalMap=source.normalMap;m.roughnessMap=source.roughnessMap;
   m.normalScale?.set(.43,.39);m.side=T.DoubleSide;
   if(/Acier peint/.test(m.name)){m.emissive.setHex(0x778893);m.emissiveIntensity=.32;}
   if(/Zinc/.test(m.name)){m.emissive.setHex(0x9cadbd);m.emissiveIntensity=.47;}
   if(/Statut/.test(m.name))signals.push(m);
   m.needsUpdate=true;
  });
  source=light(-108.70,9.43,61.29,0xffd0a6,10,5.75);
  sync();return true;
 });
 function sync(){
  const c=mode==='autorise'?0x82c5b2:mode==='relais'?0xffbd78:0xff674e;
  for(const s of signals){s.emissive.setHex(c);s.color.setHex(c);}
 }
 return {ready,update(done){const next=m13CheckpointMode(done);if(next!==mode){mode=next;sync();}},
  stats:()=>({...kit.stats()[key],fallback:usedFallback,emitters:source?1:0,mode}),dispose(){
   disposed=true;if(source)source.intensity=0;kit.dispose();root.traverse(o=>{if(o.isMesh)o.geometry.dispose();});root.removeFromParent();
  }};
}
