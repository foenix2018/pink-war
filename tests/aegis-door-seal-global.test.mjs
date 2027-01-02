import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {createHideoutDoorState, createHideoutDoors} from '../dist/hideout-doors.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {createRefugeTraversal,extendRefugeLayout} from '../dist/aegis-refuge-layout.js';
import {replaceHideoutBathroom} from '../dist/hideout-bathroom-renovation.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {planqueSolides,planqueVide} from '../dist/planque-solides.js';
import {installApartmentV3} from '../dist/aegis-apartment-v3.js';
import {installGymFurniture} from '../dist/aegis-gym-art.js';
import {installOutfitLockers} from '../dist/aegis-outfit-lockers.js';
import {extendFitnessLayout} from '../dist/hideout-fitness.js';
import {doorPanelTarget,doorPanelFrame} from '../dist/aegis-door-controls.js';
const pieces=['centre','ouest','est','command','clinique','biblio','dortoir','refectoire','repos','rue','coursives','terrasse','cour','grotte','couloir','armes','quai','services'];
function actualLayout(){
 const world=JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
 replaceHideoutBathroom([],world);extendAegisLayout(world);extendRefugeLayout(world);normalizeDistrictPlan(world);installGymFurniture(world);installOutfitLockers(world);extendFitnessLayout(world);installApartmentV3(world,{hero:"ghju"});
 world.colliders=world.colliders.filter(c=>!planqueVide(pieces,c)).concat(planqueSolides(pieces));
 return world;
}
import * as T from '../dist/vendor/three.webgpu.min.js';
import {loadAegisDoorKit} from '../dist/aegis-door-blender.js';
import {gunzipSync} from 'node:zlib';
globalThis.document={createElement(){const c={width:0,height:0};c.getContext=()=>new Proxy({}, {get:()=>()=>{}});return c;}};
const mat=()=>new Map(['Verre dépoli des portes','Métal brossé','Cuir et joints'].map(x=>[x,new T.MeshStandardMaterial({color:0xffffff})]));
const world=actualLayout(); const layout=world.doors;const stats=[];
const bytes=new Uint8Array(gunzipSync(readFileSync(new URL('../dist/assets/aegis-blender/portes.glb.gz',import.meta.url))));
const doorKit=await loadAegisDoorKit({read:async()=>bytes});
function kit(){return Object.fromEntries(Object.entries(doorKit).map(([k,g])=>[k,g.clone()]));}
function probes(d){
 const a=[],add=(x,y,joint)=>a.push({x,y,joint});
 for(let i=0;i<16;i++){let x=-d.width*.5+.003+(d.width-.006)*i/15;for(const y of [.006,.02,.04])add(x,y,'seuil');for(const y of [2.55,2.58,2.60,2.62,2.64])add(x,y,'linteau');}
 for(let i=0;i<16;i++){const y=.04+2.55*i/15;for(const x of [-d.width*.5+.003,-d.width*.5+.025,0,d.width*.5-.025,d.width*.5-.003])add(x,y,Math.abs(x)<.01?'central':'jambage');}
 return a;
}
function hit(root,d,x,y,side){
 const axis=d.axis==='x',p=new T.Vector3(d.x+(axis?side: x),d.y+y,d.z+(axis?-x:side)),v=new T.Vector3(axis?-side:0,0,axis?0:-side);return new T.Raycaster(p,v,0,2).intersectObject(root,true).length>0;
}

for(const low of [true,false])test((low?'Compact':'Blender natif')+' : 31 portes fermées des deux faces, ouvertes sans obstacle supplémentaire, refermées',()=>{
 let closed=0,open=0;assert.equal(layout.length,31);assert.ok(layout.some(d=>d.id==="aegis-resident-annex-link"));assert.ok(layout.some(d=>d.id==="aegis-resident-annex-front"));
 for(const d of layout){
  const door=createHideoutDoors({doors:[d]},mat(),{low,doorKit:low?null:kit()});
  const synced=()=>{door.applyDoorCamera?.(null);door.root.updateMatrixWorld(true);};synced();
  for(const p of probes(d))for(const side of [-1,1]){assert.ok(hit(door.root,d,p.x,p.y,side),`jour ${d.id} ${p.joint} ${p.x},${p.y},${side}`);closed++;}
  const off={x:d.x+10,z:d.z+10,elevation:d.y};door.open(d.id);for(let n=0;n<40;n++)door.update(.05,off);synced();assert.equal(door.states[0].open,1);
  for(const side of [-1,1])for(let i=0;i<9;i++)for(let j=0;j<7;j++){
   const x=-d.width*.5+.075+(d.width-.15)*i/8,y=.05+2.45*j/6;
   assert.ok(!hit(door.root,d,x,y,side),`obstruction ${d.id} ${x},${y},${side}`);open++;
  }
  for(let n=0;n<110;n++)door.update(.05,off);synced();assert.equal(door.states[0].open,0);assert.ok(hit(door.root,d,0,1.3,1),d.id+' ne referme plus');door.dispose();
 }
 console.log(JSON.stringify({low,doors:layout.length,closedRays:closed,openRays:open}));
});
