import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export const ARRIVEE_VIADUC_258=Object.freeze({x1:-13.5,x2:16,z1:47.5,z2:54.5});
export const EMPRISE_CAISSE_258=Object.freeze({x:22,z:48,w:3,d:2,h:1.5});
export function createM13Arrivee258(T,parent,M,{compact,light,west,legacy}){
 const root=new T.Group();root.name='N13 / Arrivée du viaduc, BIO-LAB';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m13/refit258/'+name+'.glb.gz?v=258',import.meta.url),castShadow:()=>false});
 const key='arrivée du viaduc';let disposed=false,fallback=false;
 const sources=[];
 const ready=Promise.all([kit.set(key,{standard:'arrivee-biolab-v258',compact:'arrivee-biolab-v258-compact',limit:60_000}),west.ready]).then(()=>{
  if(disposed)return false;
  const handle=kit.handle(key);
  if(!handle?.root){
   fallback=true;
   legacy(root,{x1:-13.5,x2:13,z1:47.5,z2:54.5});
   legacy(root,{x1:13,x2:16,z1:47.5,z2:54},'labTile');
   legacy(root,{x1:13,x2:16,z1:54,z2:54.5});
   const c=EMPRISE_CAISSE_258;
   const body=new T.Mesh(new T.BoxGeometry(c.w,c.h,c.d),M.dark);body.position.set(c.x,8+c.h/2,c.z);root.add(body);
   return false;
  }
  handle.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;const m=o.material;
   const graphite=/Graphite/.test(m.name),deck=/Acier grenaille/.test(m.name),lamp=/Opaline/.test(m.name),slab=/Beton/.test(m.name);
   const src=slab?M.concrete:graphite?M.dark:M.steel,gray=west.texture();
   m.map=slab?src.map:(gray||src.map);m.emissiveMap=m.map;m.normalMap=deck?(M.grate.normalMap||src.normalMap):src.normalMap;
   m.roughnessMap=null;m.roughness=deck?.91:.84;m.normalScale?.set(.30,.27);m.side=T.DoubleSide;
   if(deck){m.color.setHex(0x7d8992);m.metalness=.15;m.emissive.setHex(0x939fa8);m.emissiveIntensity=.33;}
   if(slab){m.color.setHex(0x8999a3);m.emissive.setHex(0x8e9da6);m.emissiveIntensity=.21;}
   if(lamp){m.emissiveMap=null;m.emissiveIntensity=.85;}
   m.needsUpdate=true;
  });
  sources.push(light(1.70,8.29,47.78,0xffddb5,9,5.7),light(9.70,8.29,54.22,0xffddb5,9,5.7));
  return true;
 });
 return {ready,stats:()=>({...kit.stats()[key],fallback,emitters:sources.length}),dispose(){
  disposed=true;for(const s of sources)s.intensity=0;kit.dispose();
  if(fallback)root.traverse(o=>{if(o.isMesh)o.geometry.dispose();});root.removeFromParent();
 }};
}
