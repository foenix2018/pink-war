import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export const HELIX_APRON=Object.freeze({id:'ancrage-v193-legacy',x1:-32,x2:32,z1:-58,z2:-36});
export function splitHelixApron(patches){
 return patches.flatMap(p=>p.id==='ancrage'&&p.x1===HELIX_APRON.x1&&p.x2===HELIX_APRON.x2&&p.z1===HELIX_APRON.z1&&p.z2>HELIX_APRON.z2
  ?[HELIX_APRON,{...p,z1:HELIX_APRON.z2}]:[p]);
}
const cases=Object.freeze([{x:-31.85,y:12,z:-46.8,yaw:0},{x:31.85,y:12,z:-45.9,yaw:Math.PI}]);
const lights=Object.freeze([{x:-31.85,y:12,z:-41.8,yaw:0},{x:31.85,y:12,z:-40.7,yaw:Math.PI}]);
const ducts=Object.freeze([{x:-31.85,y:12,z:-44.30,yaw:0},{x:31.85,y:12,z:-43.30,yaw:Math.PI,scale:[1,1,1.04]}]);
const nodes=Object.freeze([[-15,-52],[15,-52],[-15,-76],[15,-76]].map(([x,z])=>({x,y:12.01,z,yaw:0})));
export const isHelixStabilizer=o=>o.kind==='stabilizer'&&o.y===12&&nodes.some(n=>n.x===o.x&&n.z===o.z);
export const isHelixEdgeFixture=o=>o.kind.startsWith('helix-edge-');
const solid=(kind,hx,hz,height,placements)=>placements.map(o=>Object.freeze({kind,x:o.x+Math.cos(o.yaw)*hx,z:o.z,y:12,hx,hz,height,surface:'metal'}));
export const HELIX_EDGE_FIXTURES=Object.freeze([...solid('helix-edge-coffret',.238,.900,1.06,cases),...solid('helix-edge-balise',.230,.318,1.09,lights)]);
export function attachHelixTerraces(T,root,{low,env,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='HELIX / Circulations hautes';root.add(group);
 const kit=createM08BlenderRefit(T,group,{low,env,fetchImpl,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m10/refit193/'+name+'.glb.gz?v=193',import.meta.url),
  castShadow:m=>!low&&!m.transparent&&/acier|aluminium/i.test(m.name)});
 const floor='Sol modulaire extérieur';
 const stabilize='Stabilisateurs de phase';
 const set=(id,name,placements,limit)=>kit.set(id,{standard:name,compact:name+'-compact',placements,limit});
 const ready=Promise.all([
  set(floor,'terrasses-helix-sol',undefined,220_000),set(stabilize,'stabilisateur-helix',nodes,420_000),
  set('coffret','coffret-terrasse-helix-n10',cases,120_000),
  set('balise','balise-terrasse-helix-n10',lights,120_000),
  set('gaine','gaine-terrasse-helix-n10',ducts,150_000),
 ]);
 const report=id=>kit.stats()[id]??{loaded:false};
 return {ready,get replacingFloor(){return !!kit.handle(floor);},
  get replacingStabilizers(){return !!kit.handle(stabilize);},
  replacingFixture:o=>!!kit.handle(o.kind.replace('helix-edge-','')),
  stats:()=>({floor:report(floor),stabilizers:report(stabilize),fixtures:{loaded:['coffret','balise','gaine'].every(x=>report(x).loaded),coffret:report('coffret'),balise:report('balise'),gaine:report('gaine')}}),
  surface(deck,metal){
   group.traverse(o=>{
    const m=o.material;if(!m?.normalScale)return;
    const floorStone=m.name.startsWith('mineral');const src=floorStone?deck:/acier|aluminium/i.test(m.name)?metal:null;
    if(!src)return;
    if(floorStone)m.map??=src.map;
    m.normalMap??=src.normalMap;m.roughnessMap??=src.roughnessMap;
    m.normalScale.set(.21,.17);m.needsUpdate=true;
   });
  },dispose(){kit.dispose();group.removeFromParent();}
 };
}
