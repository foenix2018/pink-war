import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export const HELIX_KESSLER_PEDESTAL=Object.freeze({x:0,y:12,z:-57.10});
const A='Raccord de la liaison de Kessler',B='Socle de la liaison de Kessler';
export function mountKesslerLinkRefit(T,root,{low,env,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='HELIX / circulation et seuil du noyau';root.add(group);
 const cfg={low,env,fetchImpl,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m10/refit179/'+name+'.glb.gz?v=179',import.meta.url),
  castShadow:m=>!m.transparent&&/acier|zinc|structure|inox/i.test(m.name)&&!low
 };
 const main=createM08BlenderRefit(T,group,cfg),socle=createM08BlenderRefit(T,group,{...cfg,mountOrigin:HELIX_KESSLER_PEDESTAL});
 const choose=(file,limit)=>({standard:file,compact:file+'-compact',limit});
 const ready=Promise.all([main.set(A,choose('raccord-liaison-kessler-n10',580_000)),socle.set(B,choose('socle-liaison-kessler-n10',510_000))]);
 return {ready,
  surface(deck,metal){
   for(const kit of [main.handle(A),socle.handle(B)])kit?.root.traverse(o=>{
    const m=o.material;if(!m?.normalScale)return;
    const source=/mineral|ardoise/i.test(m.name)?deck:/acier|inox|zinc|alu/i.test(m.name)?metal:null;
    if(!source)return;
    if(/mineral/i.test(m.name))m.map??=source.map;
    m.normalMap??=source.normalMap;m.roughnessMap??=source.roughnessMap;m.normalScale.set(.19,.19);m.needsUpdate=true;
   });
  },
  stats:()=>({raccord:main.stats()[A]??{loaded:false},socle:socle.stats()[B]??{loaded:false}}),
  dispose(){main.dispose();socle.dispose();group.removeFromParent();}
 };
}
