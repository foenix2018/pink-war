import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export const SALLE_BIO_260='salle-biolab-v260';
export const BIO_LIGHTS_260=Object.freeze([
 [32.7,13.68,38.80,0xc0e4ff,137,17],[47.3,13.68,38.80,0xffddbc,126,17],
 [32.7,13.68,33.08,0xbcecff,155,17],[47.3,13.68,33.08,0xe5d1b3,138,17],
 [36.72,13.68,27.28,0xc9e8ff,115,16],[43.28,13.68,27.28,0xffd9be,103,16],
].map(Object.freeze));
export const bioStatusColor260=done=>done?0x8befc9:0xe37cac;

export function createM13BioSalle260(T,parent,M,{compact,light,materialsReady,steelTexture}){
 const root=new T.Group();root.name='N13 / Grande salle BIO-LAB';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m13/refit260/'+name+'.glb.gz?v=260c',import.meta.url),castShadow:()=>false});
 let disposed=false,fallback=false,done=false,statusMat=null;
 const sources=[],key='grande salle';
 function setScanned(val){done=!!val;if(statusMat){statusMat.color.setHex(bioStatusColor260(done));statusMat.emissive.setHex(bioStatusColor260(done));}}
 const ready=Promise.all([kit.set(key,{standard:SALLE_BIO_260,compact:SALLE_BIO_260+'-compact',limit:174_000}),materialsReady]).then(()=>{
  if(disposed)return false;
  const handle=kit.handle(key);
  if(!handle?.root){fallback=true;return false;}
  handle.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;const m=o.material;
   m.side=T.DoubleSide;
   const lamp=/Opaline/.test(m.name),status=/Voyant/.test(m.name),concrete=/Beton/.test(m.name);
   const src=concrete?M.concrete:/Graphite/.test(m.name)?M.dark:M.steel;
   if(!lamp&&!status){m.map=steelTexture?.()||src.map;m.emissiveMap=m.map;m.normalMap=src.normalMap;m.normalScale?.set(.30,.28);}
   m.roughnessMap=null;m.roughness=lamp?.43:.76;
   if(lamp){m.emissive.setHex(0xe4f0ff);m.emissiveIntensity=.9;}
   else if(status){m.emissiveIntensity=.65;statusMat=m;}
   else if(!concrete){m.color.setHex(0x92a2b3);m.emissive.setHex(0xa6b8c5);m.emissiveIntensity=.39;}
   m.needsUpdate=true;
  });
  setScanned(done);
  for(const a of BIO_LIGHTS_260){const l=light(...a);l.bio260=true;sources.push(l);}
  return true;
 });
 return {ready,setScanned,stats:()=>({...kit.stats()[key],fallback,emitters:sources.length,scan:done?'validé':'en attente'}),dispose(){
  disposed=true;for(const s of sources)s.intensity=0;kit.dispose();root.removeFromParent();
 }};
}
