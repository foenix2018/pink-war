import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export const WEST_VIADUCT_256=Object.freeze({x1:-84,x2:-60,z1:47.5,z2:54.5});
export const isM13WestViaductRail256=(x,z,a,b)=>x===-84&&z===b&&((z===47.5&&a===13)||(z===54.5&&a===43.5));
export function createM13WestViaduct256(T,parent,M,{compact,light,materialsReady,legacy}){
 const root=new T.Group();root.name='N13 / Entrée du viaduc';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m13/refit256/'+name+'.glb.gz?v=256',import.meta.url),castShadow:()=>false});
 const key='tablier ouest du viaduc';let disposed=false,fallback=false;
 const sources=[];
 const deckTextureReady=new T.TextureLoader().loadAsync(new URL('./assets/m13/refit256/acier-gris.jpg?v=256',import.meta.url)).then(t=>{
  if(disposed){t.dispose();return null;}t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=compact?2:4;return t;
 }).catch(()=>null);
 let deckTexture=null;
 const ready=Promise.all([kit.set(key,{standard:'entree-viaduc-v256',compact:'entree-viaduc-v256-compact',limit:60_000}),materialsReady,deckTextureReady]).then(([, ,gray])=>{
  if(disposed){gray?.dispose();return false;}deckTexture=gray;
  const handle=kit.handle(key);if(disposed)return false;
  if(!handle?.root){fallback=true;legacy(root);return false;}
  handle.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;const m=o.material;
   const src=/Graphite/.test(m.name)?M.dark:M.steel;
   m.map=src.map;m.emissiveMap=src.map;m.normalMap=src.normalMap;m.roughnessMap=src.roughnessMap;
   m.normalScale?.set(.42,.34);m.side=T.DoubleSide;
   if(/Acier grenaille/.test(m.name)){
    m.map=gray||src.map;m.emissiveMap=m.map;m.color.setHex(0x8999a5);
    m.normalMap=M.grate.normalMap||src.normalMap;m.metalness=.16;
    m.roughnessMap=null;m.roughness=.91;m.emissive.setHex(0x9ca5ab);m.emissiveIntensity=.30;
   }
   if(/Opaline/.test(m.name))m.emissiveIntensity=.85;
   m.needsUpdate=true;
  });
  sources.push(light(-80,8.19,47.73,0xffdfbb,9,6.0),light(-68,8.19,54.27,0xffdfbb,9,6.0));
  return true;
 });
 return {ready,texture:()=>deckTexture,stats:()=>({...kit.stats()[key],fallback,emitters:sources.length}),dispose(){
  disposed=true;for(const s of sources)s.intensity=0;kit.dispose();deckTexture?.dispose();
  if(fallback)root.traverse(o=>{if(o.isMesh)o.geometry.dispose();});root.removeFromParent();
 }};
}
