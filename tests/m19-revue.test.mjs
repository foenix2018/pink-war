import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m19-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {usesStation} from '../dist/m16-objectives.js';
import {INSIDE,OUTSIDE,trailSamples} from '../dist/m19-floor-spec.js';

const cols=L.buildCollisions(),traversal=L.createTraversal();
const game=()=>{const g=new ArenaGame(cols,()=>.5,traversal);g.nextWave=-1;g.mode='campaign';return g;};
const at=(g,x,z)=>Object.assign(g.player,{x,z,elevation:L.groundSample(x,z),grounded:true,verticalSpeed:0});
function walk(g,x,z,limit=4500){
 const y=L.groundSample(x,z);
 for(let f=0;f<limit;f++){
  const dx=x-g.player.x,dz=z-g.player.z,dist=Math.hypot(dx,dz);
  if(dist<.27&&Math.abs(g.player.elevation-y)<.27)return true;
  const yaw=Math.atan2(-dx,-dz);g.step(1/60,{x:0,z:-Math.min(1,dist*2.7),yaw,moveYaw:yaw});
 }
 return false;
}
test('M19 both main and auxiliary routes pass actual controller physics',()=>{
 const g=game();at(g,L.START.x,L.START.z);
 let n=0;
 for(const [i,p] of L.GUIDES.entries()){
  const complete=new Set(L.INTERACTIONS.slice(0,i).map(p=>p.id));
  g.replaceObstacles(L.buildCollisions({approachGateOpen:complete.has('s2-1'),thresholdOpen:complete.has('s7-2')}));
  for(const {x,z} of p.slice(1)){assert.ok(walk(g,x,z),L.INTERACTIONS[i].id+' @ '+x+' '+z);n++;}
 }
 assert.equal(n,29);
 for(const r of L.EXPLORATION){at(g,...r.points[0]);for(const [x,z] of r.points.slice(1))assert.ok(walk(g,x,z),r.id+' @ '+x+' '+z);}
});
test('M19 all 21 stations have physical colliders and stand reachable from their fronts',()=>{
 const g=game(),stations=L.objectiveStations();
 assert.equal(stations.length,21);
 for(const [i,s] of stations.entries()){
  const it=L.INTERACTIONS[i];assert.equal(it.id,s.id);
  assert.ok(cols.some(c=>c.id==='m19-console-'+s.id));
  at(g,it.x,it.z);assert.ok(walk(g,s.face.x,s.face.z,s.mount?420:100),s.id);
  assert.equal(usesStation(g.player,s),true,s.id);
  assert.equal(usesStation({x:s.x-Math.sin(s.yaw),z:s.z-Math.cos(s.yaw),elevation:s.y},s),false);
 }
});
test('M19 material classification and trail mesh follow actual surface',()=>{
 for(const r of L.ROOMS){assert.ok(INSIDE[r.id]);assert.equal(L.walkSurfaces(r.x,r.z)[0].surface,INSIDE[r.id].sound);}
 for(const r of L.FLOORS.filter(f=>OUTSIDE[f.id]))assert.equal(L.walkSurfaces(r.x+20,r.z)[0].surface,'concrete');
 assert.equal(L.walkSurfaces(-105,100)[0].surface,'tarmac');
 assert.equal(L.walkSurfaces(-185,185)[0].surface,'gravel');
 assert.equal(INSIDE['sector-6'].tile,1.55);
 for(const r of L.EXPLORATION){
  const n=trailSamples(r.points,L.groundSample);
  assert.ok(n.every((s,i)=>s.y===L.groundSample(s.x,s.z)&&(!i||s.along>n[i-1].along)));
 }
});
test('M19 ORDRE display uses the sculpted mask and updates the actual optical state',async()=>{
 const T=await import('../dist/vendor/three.webgpu.min.js');
 const {createOrdreProjection}=await import('../dist/m19-projection.js');
 const {root,phase,update}=createOrdreProjection(T,{low:true});
 assert.equal(root.children.length,4);
 update(0,{level:1});
 const mask=root.children[0];
 assert.ok(mask.geometry.attributes.position.count>500);
 assert.equal(mask.geometry.attributes.color.count,mask.geometry.attributes.position.count);
 assert.ok(mask.material.opacity>.8);
 phase(true);update(0,{level:1});assert.ok(mask.material.opacity<.3);
 assert.ok(root.children.slice(1).every(x=>x.material.opacity<.2));
 phase(false);update(0,{level:1});assert.ok(mask.material.opacity>.8);
});

test('both sentinel service banks are physical and do not interrupt the chamber axis',async()=>{
 const {SENTINEL_BAYS}=await import('../dist/m19-sentinel-bays.js');
 const banks=L.buildCollisions().filter(c=>c.kind==='banc de sentinelles');
 assert.equal(banks.length,2);
 for(const p of SENTINEL_BAYS){
  assert.ok(banks.some(a=>a.z===p.z&&a.height===4.56&&Math.abs(a.x-p.x)<.2));
  assert.equal(L.groundSample(p.x,p.z),12);
  assert.ok(banks.every(a=>Math.abs(a.x-105)>a.hx+.42));
 }
});
