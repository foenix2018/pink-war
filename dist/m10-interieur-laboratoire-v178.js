import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export const HELIX_LAB_INSET=Object.freeze({x1:-21.847,x2:-18.153,z1:-69.809,z2:-59.731});
export const HELIX_LAB_TROLLEY=Object.freeze({x:-25.57,y:12.028,z:-69.3});
const A='Rénovation intérieure / laboratoire ouest',B='Chariot optique / laboratoire ouest';
export function mountHelixLabInterior(T,root,{low,env,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='HELIX / laboratoire ouest aménagé';root.add(group);
 const cfg={low,env,fetchImpl,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m10/refit178/'+name+'.glb.gz?v=178',import.meta.url),
  castShadow:m=>!m.transparent&&/acier|zinc|structure|inox/i.test(m.name)&&!low
 };
 const main=createM08BlenderRefit(T,group,cfg),cart=createM08BlenderRefit(T,group,{...cfg,mountOrigin:HELIX_LAB_TROLLEY});
 const stable=(file,limit)=>({standard:file,compact:file+'-compact',limit});
 const ready=Promise.all([main.set(A,stable('interieur-laboratoire-helix-n10',580_000)),cart.set(B,stable('chariot-laboratoire-helix-n10',480_000))]);
 return {ready,get interiorReady(){return !!main.handle(A);},get equipmentReady(){return !!cart.handle(B);},
  surface(deck,metal){
   for(const kit of [main.handle(A),cart.handle(B)])kit?.root.traverse(o=>{
    const m=o.material;if(!m?.normalScale)return;
    const source=/mineral/i.test(m.name)?deck:/acier|inox|zinc|alu/i.test(m.name)?metal:null;
    if(!source)return;
    if(/mineral/i.test(m.name))m.map??=source.map;
    m.normalMap??=source.normalMap;m.roughnessMap??=source.roughnessMap;m.normalScale.set(.19,.19);m.needsUpdate=true;
   });
  },
  stats:()=>({interior:main.stats()[A]??{loaded:false},equipment:cart.stats()[B]??{loaded:false}}),
  dispose(){main.dispose();cart.dispose();group.removeFromParent();}
 };
}
