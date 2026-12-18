import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
const A='HELIX / hall d’accueil et salons';
const fixture=(kind,x,z,hx,hz,height)=>Object.freeze({kind:'helix-hall-'+kind,x,z,hx,hz,y:6,height,surface:kind==='assise'?'fabric':'metal'});
export const HELIX_HALL_FIXTURES=Object.freeze([-1,1].flatMap(s=>[
 fixture('assise',s*15.1,-21.45,1.77,.57,1.13),fixture('assise',s*15.1,-26,1.77,.57,1.13),
 fixture('table',s*15.1,-23.73,.95,.50,.54),fixture('ecran',s*13.7,-32.62,2.52,.68,2.25),
 fixture('rangement',s*18.72,-29,.5,1.31,1.0)
]));
export const isHelixHallFixture=c=>c.kind.startsWith('helix-hall-');
export function attachHelixHall(T,root,{low,env,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='HELIX / hall meublé en Blender';root.add(group);
 const kit=createM08BlenderRefit(T,group,{low,env,fetchImpl,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m10/refit192/'+name+'.glb.gz?v=192',import.meta.url),
  castShadow:m=>!low&&!m.transparent&&/acier|mineral|textile/.test(m.name)});
 const ready=kit.set(A,{standard:'hall-reception-helix',compact:'hall-reception-helix-compact',limit:1_300_000});
 return {ready,get replacing(){return !!kit.handle(A);},stats:()=>({kit:kit.stats()[A]??{loaded:false}}),
  surface(deck,metal){
   kit.handle(A)?.root.traverse(o=>{
    const m=o.material;if(!m?.normalScale)return;
    const floor=/mineral|dalle/.test(m.name);const src=floor?deck:m.name.startsWith('acier')?metal:null;if(!src)return;
    if(floor)m.map??=src.map;
    m.normalMap??=src.normalMap;m.roughnessMap??=src.roughnessMap;
    m.normalScale.set(.16,.15);m.needsUpdate=true;
   });
  },dispose(){kit.dispose();group.removeFromParent();}
 };
}
