import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export const HELIX_ARCHIVE_INSET=Object.freeze({x1:18.113,x2:21.887,z1:-69.803,z2:-60.089});
export const HELIX_ARCHIVE_CASSETTES=Object.freeze({x:24.81,y:12,z:-73.25});
const A='Rénovation intérieure / archives est',B='Casiers de transfert / archives';
export function mountArchiveInterior(T,root,{low,env,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='HELIX / circulation des archives';root.add(group);
 const cfg={low,env,fetchImpl,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m10/refit181/'+name+'.glb.gz?v=181',import.meta.url),
  castShadow:m=>!m.transparent&&/acier|zinc|structure|inox/i.test(m.name)&&!low
 };
 const main=createM08BlenderRefit(T,group,cfg),props=createM08BlenderRefit(T,group,{...cfg,mountOrigin:HELIX_ARCHIVE_CASSETTES});
 const choose=(file,limit)=>({standard:file,compact:file+'-compact',limit});
 const ready=Promise.all([main.set(A,choose('interieur-archives-helix-n10',580_000)),props.set(B,choose('casiers-transfert-archives-n10',470_000))]);
 return {ready,get interiorReady(){return !!main.handle(A);},get cassettesReady(){return !!props.handle(B);},
  surface(deck,metal){
   for(const kit of [main.handle(A),props.handle(B)])kit?.root.traverse(o=>{
    const m=o.material;if(!m?.normalScale)return;
    const source=/mineral/i.test(m.name)?deck:/acier|inox|zinc|alu/i.test(m.name)?metal:null;
    if(!source)return;
    if(/mineral/i.test(m.name))m.map??=source.map;
    m.normalMap??=source.normalMap;m.roughnessMap??=source.roughnessMap;m.normalScale.set(.19,.19);m.needsUpdate=true;
   });
  },
  stats:()=>({interior:main.stats()[A]??{loaded:false},cassettes:props.stats()[B]??{loaded:false}}),
  dispose(){main.dispose();props.dispose();group.removeFromParent();}
 };
}
