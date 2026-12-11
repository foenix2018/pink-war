import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m18-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {usesStation} from '../dist/m16-objectives.js';
import {INSIDE,OUTSIDE,trailSamples} from '../dist/m18-floor-spec.js';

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
test('M18 both main and auxiliary routes pass actual controller physics',()=>{
 const g=game();at(g,L.START.x,L.START.z);
 let n=0;
 for(const [i,p] of L.GUIDES.entries())for(const {x,z} of p.slice(1)){assert.ok(walk(g,x,z),L.INTERACTIONS[i].id+' @ '+x+' '+z);n++;}
 assert.equal(n,29);
 for(const r of L.EXPLORATION){at(g,...r.points[0]);for(const [x,z] of r.points.slice(1))assert.ok(walk(g,x,z),r.id+' @ '+x+' '+z);}
});
test('M18 all 21 stations have physical colliders and stand reachable from their fronts',()=>{
 const g=game(),stations=L.objectiveStations();
 assert.equal(stations.length,21);
 for(const [i,s] of stations.entries()){
  const it=L.INTERACTIONS[i];assert.equal(it.id,s.id);
  if(s.automatic){assert.ok(!cols.some(c=>c.id==='m18-console-'+s.id));continue;}
  assert.ok(cols.some(c=>c.id==='m18-console-'+s.id));
  at(g,it.x,it.z);assert.ok(walk(g,s.face.x,s.face.z,s.mount?420:100),s.id);
  assert.equal(usesStation(g.player,s),true,s.id);
  assert.equal(usesStation({x:s.x-Math.sin(s.yaw),z:s.z-Math.cos(s.yaw),elevation:s.y},s),false);
 }
});
test('M18 material classification and trail mesh follow actual surface',()=>{
 for(const r of L.ROOMS){assert.ok(INSIDE[r.id]);assert.equal(L.walkSurfaces(r.x,r.z)[0].surface,INSIDE[r.id].sound);}
 for(const r of L.FLOORS.filter(f=>OUTSIDE[f.id]))assert.equal(L.walkSurfaces(r.x+20,r.z)[0].surface,'concrete');
 assert.equal(L.walkSurfaces(-90,130)[0].surface,'tarmac');
 assert.equal(L.walkSurfaces(-185,185)[0].surface,'gravel');
 assert.equal(INSIDE['sector-6'].tile,1.75);
 for(const r of L.EXPLORATION){
  const n=trailSamples(r.points,L.groundSample);
  assert.ok(n.every((s,i)=>s.y===L.groundSample(s.x,s.z)&&(!i||s.along>n[i-1].along)));
 }
});

test('both anchors are supported and clear of the straight control aisle',async()=>{
 const {HELIX_ANCHORS}=await import('../dist/m18-anchor-bank.js');
 const anchors=L.buildCollisions().filter(c=>c.kind==='ancrage HELIX');
 assert.equal(anchors.length,2);
 for(const p of HELIX_ANCHORS){
  assert.ok(anchors.some(a=>a.x===p.x&&a.z===p.z&&a.height===5.8));
  assert.equal(L.groundSample(p.x,p.z),12);
  for(const z of [27,28,29,30,31,32])assert.ok(anchors.every(a=>Math.abs(a.x-55)>a.hx+.42));
 }
});

test('HELIX portal posts are solid and leave the mission aisle clear in both directions',async()=>{
 const {HELIX_ACCESS:e,helixAccessSolids}=await import('../dist/m18-helix-entry-plan.js');
 const solids=helixAccessSolids(L.groundSample);
 assert.equal(solids.length,3);
 assert.ok(solids.every(s=>cols.some(c=>c.id===s.id)));
 assert.ok(Math.abs((solids[1].x-solids[1].hx)-(solids[0].x+solids[0].hx)-e.clearWidth)<1e-8);
 assert.ok(Math.abs(solids[2].y-L.groundSample(e.x,e.z)-e.clearHeight)<1e-8);
 for(const side of [-1,1]){
  const g=game(),x=e.x+side*.77;at(g,x,e.z+2.7);
  assert.ok(walk(g,x,e.z-2.7,300));
  assert.ok(walk(g,x,e.z+2.7,300));
 }
 const g=game();at(g,solids[0].x,e.z+2.7);
 assert.equal(walk(g,solids[0].x,e.z,160),false);
});

test('JANUS service bays stay outside the roadway and both edges reach the workshop',async()=>{
 const {JANUS_LINK:p,janusLinkSolids}=await import('../dist/m18-janus-link-plan.js');
 const cases=janusLinkSolids(L.groundSample);
 assert.equal(cases.length,6);
 assert.ok(cases.every(c=>c.z-c.hz>p.z+p.roadHalf+1&&cols.some(v=>v.id===c.id)));
 for(const s of [-1,1]){
  const g=game(),z=p.z+s*1.65;
  at(g,p.from,z);
  assert.ok(walk(g,-69,z,1500),'reach the JANUS sill by the road edge');
  assert.ok(walk(g,-69,p.z,160));
  assert.ok(walk(g,-60.6,p.z,450),'move into the workshop through the existing opening');
  assert.ok(walk(g,-69,p.z,450));
  assert.ok(walk(g,-69,z,160));
  assert.ok(walk(g,p.from,z,1500),'return to HELIX');
 }
 assert.ok(L.objectiveStations().find(o=>o.id==='s1-0').automatic);
});
