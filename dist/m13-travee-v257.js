import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export const CENTRAL_VIADUCT_257=Object.freeze({x1:-43.5,x2:-13.5,z1:47.5,z2:54.5});
export function createM13CentralViaduct257(T,parent,M,{compact,light,west,legacy}){
 const root=new T.Group();root.name='N13 / Travée centrale du viaduc';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m13/refit257/'+name+'.glb.gz?v=257',import.meta.url),castShadow:()=>false});
 const key='travée centrale';let disposed=false,fallback=false;
 const sources=[];
 const ready=Promise.all([kit.set(key,{standard:'travee-centrale-v257',compact:'travee-centrale-v257-compact',limit:60_000}),west.ready]).then(()=>{
  if(disposed)return false;
  const handle=kit.handle(key);
  if(!handle?.root){fallback=true;legacy(root,CENTRAL_VIADUCT_257);return false;}
  handle.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;const m=o.material;
   const graphite=/Graphite/.test(m.name),deck=/Acier grenaille/.test(m.name),lamp=/Opaline/.test(m.name);
   const src=graphite?M.dark:M.steel,gray=west.texture();
   m.map=gray||src.map;m.emissiveMap=m.map;m.normalMap=deck?(M.grate.normalMap||src.normalMap):src.normalMap;
   m.roughnessMap=null;m.roughness=deck?.91:.84;m.normalScale?.set(.37,.32);m.side=T.DoubleSide;
   if(deck){m.color.setHex(0x7d8992);m.metalness=.15;m.emissive.setHex(0x939fa8);m.emissiveIntensity=.33;}
   if(lamp){m.emissiveMap=null;m.emissiveIntensity=.9;}
   m.needsUpdate=true;
  });
  sources.push(light(-32,8.29,47.78,0xffddb5,11,6.1),light(-20,8.29,54.22,0xffddb5,11,6.1));
  return true;
 });
 return {ready,stats:()=>({...kit.stats()[key],fallback,emitters:sources.length}),dispose(){
  disposed=true;for(const s of sources)s.intensity=0;kit.dispose();
  if(fallback)root.traverse(o=>{if(o.isMesh)o.geometry.dispose();});root.removeFromParent();
 }};
}
