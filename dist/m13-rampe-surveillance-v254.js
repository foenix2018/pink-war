import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export const isM13SecurityRail254=r=>r.x===-116&&r.b===-132&&r.y0===8&&r.y1===14&&r.z===r.d&&(r.z===60||r.z===68);
export function createM13SecurityRamp254(T,parent,M,{compact,light,materialsReady,legacy}){
 const root=new T.Group();root.name='N13 / Rampe du poste de surveillance';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m13/refit254/'+name+'.glb.gz?v=254',import.meta.url),castShadow:()=>false});
 const key='rampe poste de surveillance';let disposed=false,fallback=false;
 const sources=[];
 const ready=Promise.all([kit.set(key,{standard:'rampe-surveillance-v254',compact:'rampe-surveillance-v254-compact',limit:70_000}),materialsReady]).then(()=>{
  const handle=kit.handle(key);if(disposed)return false;
  if(!handle?.root){fallback=true;legacy(root);return false;}
  handle.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;const m=o.material;
   if(/Opaline/.test(m.name)){
    m.map=M.steel.map;m.emissiveMap=m.map;m.emissiveIntensity=.75;
   }else{
    const src=/Graphite/.test(m.name)?M.dark:M.steel;
    m.map=src.map;m.emissiveMap=src.map;m.normalMap=/Toles/.test(m.name)?M.grate.normalMap||src.normalMap:src.normalMap;
    m.normalScale?.set(.61,.47);m.roughnessMap=src.roughnessMap;
    if(/Toles/.test(m.name)){m.emissive.setHex(0x849199);m.emissiveIntensity=.53;m.metalness=.22;m.roughness=.84;m.roughnessMap=null;}
    if(/Main courante/.test(m.name)){m.color.setHex(0xa6a090);m.emissiveIntensity=.35;}
   }
   m.side=T.DoubleSide;m.needsUpdate=true;
  });
  const a=16*2/7,b=16*6/7;
  sources.push(light(-116-a,8+a*.375+.33,60.18,0xffd0a6,7,5.7),light(-116-b,8+b*.375+.33,67.82,0xffd0a6,7,5.7));
  return true;
 });
 return {ready,stats:()=>({...kit.stats()[key],fallback,emitters:sources.length}),dispose(){
  disposed=true;for(const s of sources)s.intensity=0;kit.dispose();
  if(fallback)root.traverse(o=>{if(o.isMesh)o.geometry.dispose();});root.removeFromParent();
 }};
}
