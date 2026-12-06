import {FAREWELL_DURATION} from '../dist/m20-farewell-rules.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m20-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createM20Mission} from '../dist/m20-mission.js';
import {usesStation} from '../dist/m16-objectives.js';
import {INSIDE,OUTSIDE,trailSamples} from '../dist/m20-floor-spec.js';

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
test('M20 both main and auxiliary routes pass actual controller physics',()=>{
 const g=game();at(g,L.START.x,L.START.z);
 let n=0;const done=[];g.replaceObstacles(L.buildCollisions(done));
 for(const [i,p] of L.GUIDES.entries()){
  for(const {x,z} of p.slice(1)){assert.ok(walk(g,x,z),L.INTERACTIONS[i].id+' @ '+x+' '+z);n++;}
  done.push(L.INTERACTIONS[i].id);g.replaceObstacles(L.buildCollisions(done));
 }
 assert.equal(n,30);
 for(const r of L.EXPLORATION){at(g,...r.points[0]);for(const [x,z] of r.points.slice(1))assert.ok(walk(g,x,z),r.id+' @ '+x+' '+z);}
});
test('M20 all 22 stations have physical colliders and stand reachable from their fronts',()=>{
 const g=game(),stations=L.objectiveStations();
 assert.equal(stations.length,22);
 for(const [i,s] of stations.entries()){
  const it=L.INTERACTIONS[i];assert.equal(it.id,s.id);
  if(s.automatic){assert.ok(!cols.some(c=>c.id==='m20-console-'+s.id));continue;}
  assert.ok(cols.some(c=>c.id==='m20-console-'+s.id||s.authored&&c.x===s.x&&c.z===s.z&&c.height===1.5));
  at(g,it.x,it.z);assert.ok(walk(g,s.face.x,s.face.z,100),s.id);
  assert.equal(usesStation(g.player,s),true,s.id);
  assert.equal(usesStation({x:s.x-Math.sin(s.yaw),z:s.z-Math.cos(s.yaw),elevation:s.y},s),false);
 }
});
test('M20 material classification and trail mesh follow actual surface',()=>{
 for(const r of L.ROOMS){assert.ok(INSIDE[r.id]);assert.equal(L.walkSurfaces(r.x,r.z)[0].surface,INSIDE[r.id].sound);}
 for(const r of L.FLOORS.filter(f=>OUTSIDE[f.id]))assert.equal(L.walkSurfaces(r.x+20,r.z)[0].surface,'concrete');
 assert.equal(L.walkSurfaces(-140,75)[0].surface,'tarmac');
 assert.equal(L.walkSurfaces(-185,185)[0].surface,'gravel');
 assert.equal(INSIDE['sector-7'].tile,1.75);
 for(const r of L.EXPLORATION){
  const n=trailSamples(r.points,L.groundSample);
  assert.ok(n.every((s,i)=>s.y===L.groundSample(s.x,s.z)&&(!i||s.along>n[i-1].along)));
 }
});
test('M20 actual cabin at the point of separation is reachable through its doorway',()=>{
 const d=L.chapterSpaces().doors.find(p=>p.room==='sector-7');assert.ok(d);
 const g=game(),dx=d.axis==='z'?d.side:0,dz=d.axis==='x'?d.side:0;
 at(g,d.x+dx*2.55,d.z+dz*2.55);
 assert.ok(walk(g,d.x-dx*.95,d.z-dz*.95,360));
});
test('M20 requires deliberate consent at the console; the exit remembers the closure',()=>{
 const g=game(),done=L.INTERACTIONS.slice(0,L.INTERACTIONS.findIndex(p=>p.id==='truth')).map(p=>p.id),saved=new Map();
 saved.set('pink-wars-preview-m20-checkpoint-v1-ghju',JSON.stringify({version:1,stage:done.length,done,reads:[]}));
 const storage={getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)},doors={};
 const make=()=>createM20Mission({game:g,storage,hooks:{setDoor:(id,open)=>doors[id]=open}});
 let m=make();m.start({resume:true});
 const gate=L.GATES.find(gate=>gate.id==='gate-exit');
 assert.equal(doors[gate.id],false);
 const isGate=c=>c.kind==='gate-closed'&&c.x===gate.x&&c.z===gate.z;
 assert.ok(g.obstacles.some(isGate));
 for(const id of ['truth','s7-2']){
  g.enemies=[];const s=L.objectiveStations().find(p=>p.id===id);at(g,s.face.x,s.face.z);m.update();
  assert.equal(m.hold,null,'approaching the console does not grant consent');
  assert.ok(m.alive(id)>0,'encounter waits for the area');g.enemies=[];
  assert.equal(m.interact()?.id,id);
  assert.equal(m.resonance,true);
  g.time+=L.HOLDS[id]+1;m.update();g.enemies=[];m.update();
  if(id==='s7-2'){
   assert.equal(m.farewell.active,true,'a completed hold begins the authored cutscene');
   assert.equal(doors[gate.id],false,'the exit stays shut until the goodbye is complete');
   g.time+=FAREWELL_DURATION+.1;m.update();
  }
  assert.ok(m.done.includes(id));
 }
 assert.equal(doors[gate.id],true);assert.ok(m.opened.includes(gate.id));assert.ok(!g.obstacles.some(isGate));
 m=make();m.start({resume:true});assert.equal(m.stageId,'s8-0');assert.equal(doors[gate.id],true);
});
test('M20 pixel silhouette reveals strictly upward and ends with two signals, then resets',async()=>{
 const T=await import('../dist/vendor/three.webgpu.min.js');
 const {createM20Epilogue}=await import('../dist/m20-epilogue.js');
 const e=createM20Epilogue(T,{low:true});
 assert.equal(e.stats().active,false);e.play();assert.equal(e.stats().points,0);
 e.update(2);const partial=e.stats();assert.ok(partial.points>0&&partial.points<partial.total);
 e.update(6);const full=e.stats();assert.equal(full.points,full.total);assert.equal(full.signals,2);
 e.stop();assert.equal(e.stats().active,false);e.play();assert.equal(e.stats().points,0);assert.equal(e.stats().signals,0);
});

test('dawn camera starts close, widens gradually and holds the last framing',async()=>{
 const {dawnShot}=await import('../dist/m20-dawn-cradle.js');
 const a=dawnShot(0),b=dawnShot(3),c=dawnShot(8.5);
 assert.ok(a.x<b.x&&b.x<c.x);assert.ok(a.y<b.y&&b.y<c.y);assert.ok(a.fov<b.fov&&b.fov<c.fov);
 assert.deepEqual(dawnShot(-10),a);assert.deepEqual(dawnShot(20),c);
});
