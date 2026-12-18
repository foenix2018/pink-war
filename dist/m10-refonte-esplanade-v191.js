import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
const A='HELIX / jardin, balises et galerie ouest';
export const HELIX_SERVICE_BAYS=Object.freeze([
 [-38.65,25.2,.56,.98,2.43],[-38.65,37.1,.56,.98,2.43],[-38.65,48.0,.56,.98,2.43],
 [29.20,18.5,.56,.94,1.99],[29.20,31.2,.56,.94,1.99],[29.20,45.3,.56,.94,1.99]
].map(([x,z,hx,hz,height])=>Object.freeze({kind:'helix-service-gallery',x,z,hx,hz,y:0,height,surface:'metal'})));
const sites={
 'helix-service-gallery':HELIX_SERVICE_BAYS.map(({x,y,z})=>[x,y,z]),
 planter:[[-12,0,46],[12,0,46],[-12,0,21],[12,0,21],[-22,0,37],[22,0,37],[35,3,40],[35,3,26],[-12,6,-4],[12,6,-4]],
 monolith:[[-20,0,28],[20,0,28],[-8,0,18.5],[8,0,18.5],[-18,0,52],[18,0,52]],
 column:[16,22,28,34,40,46,52].map(z=>[-31,0,z]),
 bench:[[-36,0,31],[-36,0,43]]
};
export const HELIX_GALLERY_SITES=Object.freeze(Object.fromEntries(Object.entries(sites).map(([k,a])=>[k,Object.freeze(a.map(Object.freeze))])));
export function isHelixGalleryFixture(c){
 return HELIX_GALLERY_SITES[c.kind]?.some(([x,y,z])=>Math.abs(c.x-x)<.001&&Math.abs(c.y-y)<.001&&Math.abs(c.z-z)<.001)??false;
}
export function attachHelixGallery(T,root,{low,env,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='HELIX / Esplanade, galerie et terrasses';root.add(group);
 const kit=createM08BlenderRefit(T,group,{low,env,fetchImpl,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m10/refit191/'+name+'.glb.gz?v=191',import.meta.url),
  castShadow:m=>!low&&!m.transparent&&/acier|mineral/.test(m.name)});
 const ready=kit.set(A,{standard:'esplanade-galerie-helix',compact:'esplanade-galerie-helix-compact',limit:1_210_000});
 return {ready,get replacing(){return !!kit.handle(A);},stats:()=>({kit:kit.stats()[A]??{loaded:false}}),
  surface(deck,metal){
   kit.handle(A)?.root.traverse(o=>{
    const m=o.material;if(!m?.normalScale)return;
    const floor=m.name.startsWith('mineral');
    const src=floor?deck:m.name.startsWith('acier')?metal:null;if(!src)return;
    if(floor)m.map??=src.map;
    m.normalMap??=src.normalMap;m.roughnessMap??=src.roughnessMap;
    m.normalScale.set(.16,.14);m.needsUpdate=true;
   });
  },dispose(){kit.dispose();group.removeFromParent();}
 };
}
