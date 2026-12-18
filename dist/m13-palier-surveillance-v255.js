import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
import {m13CheckpointMode} from './m13-checkpoint-plan.js';
const IDS=new Set(['security-cab--1','security-cab-1','v4-security-2']);
export const isM13WatchLandingProp255=id=>IDS.has(id);
export function createM13WatchLanding255(T,parent,M,{compact,light,props,materialsReady}){
 const root=new T.Group();root.name='N13 / Palier du poste de surveillance';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m13/refit255/'+name+'.glb.gz?v=255',import.meta.url),castShadow:()=>false});
 const key='mobilier palier surveillance';let disposed=false,usedFallback=false,mode='controle';
 const signals=[],sources=[];
 const ready=Promise.all([kit.set(key,{standard:'palier-surveillance-v255',compact:'palier-surveillance-v255-compact',limit:75_000}),materialsReady]).then(()=>{
  const handle=kit.handle(key);if(disposed)return false;
  if(!handle?.root){
   for(const p of props){const o=new T.Mesh(new T.BoxGeometry(p.w,p.h,p.d),M.dark);o.position.set(p.x,p.y+p.h/2,p.z);o.userData.noWorldShadow=true;root.add(o);}
   usedFallback=true;return false;
  }
  handle.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;const m=o.material;
   const source=/Graphite/.test(m.name)?M.dark:M.steel;
   m.map=source.map;m.emissiveMap=source.map;m.normalMap=source.normalMap;m.roughnessMap=source.roughnessMap;
   m.normalScale?.set(.49,.39);m.side=T.DoubleSide;
   if(/Acier peint/.test(m.name)){m.emissive.setHex(0x7d8f9b);m.emissiveIntensity=.33;}
   if(/Zinc/.test(m.name)){m.emissive.setHex(0xadb3b4);m.emissiveIntensity=.46;}
   if(/Signal/.test(m.name))signals.push(m);
   m.needsUpdate=true;
  });
  for(const x of [-139,-157])sources.push(light(x,17.05,60.46,0xffd5a5,21,6.6));
  sync();return true;
 });
 function sync(){
  const c=mode==='autorise'?0x82c5b2:mode==='relais'?0xffbd78:0xff674e;
  for(const s of signals){s.emissive.setHex(c);s.color.setHex(c);}
 }
 return {ready,update(done){const next=m13CheckpointMode(done);if(next!==mode){mode=next;sync();}},
  stats:()=>({...kit.stats()[key],fallback:usedFallback,emitters:sources.length,mode}),dispose(){
   disposed=true;for(const source of sources)source.intensity=0;kit.dispose();root.traverse(o=>{if(o.isMesh)o.geometry.dispose();});root.removeFromParent();
  }};
}
