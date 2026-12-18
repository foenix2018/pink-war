import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
const cart=Object.freeze([{x:45.35,y:12.004,z:-64.80,yaw:0}]);
const racks=Object.freeze([{x:45.35,y:12.004,z:-61.32,yaw:0},{x:70.71,y:12.004,z:-50.60,yaw:Math.PI}]);
export const isHelixQuaiObject=o=>o.kind.startsWith('helix-quai194-');
const solid=(kind,hx,hz,height,sites)=>sites.map(o=>Object.freeze({kind:'helix-quai194-'+kind,x:o.x,z:o.z,y:12,hx,hz,height,surface:'metal'}));
export const HELIX_QUAI_FIXTURES=Object.freeze([...solid('chariot',.354,.776,1.07,cart),...solid('rack',.371,.833,1.475,racks)]);
export function attachHelixQuai194(T,root,{low,env,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='AEGIS / Quai de transit et secours';root.add(group);
 const kit=createM08BlenderRefit(T,group,{low,env,reuseGeometry:true,fetchImpl,
  assetURL:name=>new URL('./assets/m10/refit194/'+name+'.glb.gz?v=194',import.meta.url),
  castShadow:m=>!low&&!m.transparent&&/acier|aluminium/i.test(m.name)});
 const set=(id,name,placements,limit)=>kit.set(id,{standard:name,compact:name+'-compact',placements,limit});
 const ready=Promise.all([set('floor','quai-aegis-v194',undefined,500_000),
  set('chariot','chariot-service-quai-aegis-n10',cart,240_000),
  set('rack','ratelier-service-quai-aegis-n10',racks,240_000)]);
 const report=id=>kit.stats()[id]??{loaded:false};
 return {ready,get replacingFloor(){return !!kit.handle('floor');},replacingFixture:o=>!!kit.handle(o.kind.replace('helix-quai194-','')),
  stats:()=>({floor:report('floor'),fixtures:{loaded:report('chariot').loaded&&report('rack').loaded,chariot:report('chariot'),rack:report('rack')}}),
  surface(deck,metal,grip){
   group.traverse(o=>{
    const m=o.material;if(!m?.normalScale)return;
    const floorStone=m.name.startsWith('mineral'),plate=m.name.startsWith('platelage'),src=floorStone?deck:plate?grip:/acier|aluminium/i.test(m.name)?metal:null;
    if(!src)return;
    if(floorStone||plate)m.map??=src.map;
    m.normalMap??=src.normalMap;m.roughnessMap??=src.roughnessMap;m.normalScale.set(.24,.18);m.needsUpdate=true;
   });
  },dispose(){kit.dispose();group.removeFromParent();}
 };
}
