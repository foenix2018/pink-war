import {footprintContains} from '../dist/world-collision.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m17-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {usesStation} from '../dist/m16-objectives.js';
import {INTERIOR,PROFILE,trailSamples} from '../dist/m17-floor-spec.js';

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
test('M17 both main and auxiliary routes pass actual controller physics',()=>{
 const g=game();at(g,L.START.x,L.START.z);
 let n=0;
 for(const [i,p] of L.GUIDES.entries())for(const {x,z} of p.slice(1)){assert.ok(walk(g,x,z),L.INTERACTIONS[i].id+' @ '+x+' '+z);n++;}
 assert.equal(n,29);
 for(const r of L.EXPLORATION){at(g,...r.points[0]);for(const [x,z] of r.points.slice(1))assert.ok(walk(g,x,z),r.id+' @ '+x+' '+z);}
});
test('M17 all 21 stations have physical colliders and stand reachable from their fronts',()=>{
 const g=game(),stations=L.objectiveStations();
 assert.equal(stations.length,21);
 for(const [i,s] of stations.entries()){
  const it=L.INTERACTIONS[i];assert.equal(it.id,s.id);
  if(s.automatic){assert.ok(!cols.some(c=>c.id==='m17-console-'+s.id));continue;}
  assert.ok(cols.some(c=>c.id==='m17-console-'+s.id));
  at(g,it.x,it.z);assert.ok(walk(g,s.face.x,s.face.z,100),s.id);
  assert.equal(usesStation(g.player,s),true,s.id);
  assert.equal(usesStation({x:s.x-Math.sin(s.yaw),z:s.z-Math.cos(s.yaw),elevation:s.y},s),false);
 }
});
test('M17 material classification and trail mesh follow actual surface',()=>{
 for(const r of L.ROOMS){assert.ok(INTERIOR[r.id]);assert.equal(L.walkSurfaces(r.x,r.z)[0].surface,INTERIOR[r.id].sound);}
 for(const r of L.FLOORS){assert.ok(PROFILE[r.id]);assert.equal(L.walkSurfaces(r.x+20,r.z)[0].surface,PROFILE[r.id].sound);}
 assert.equal(L.walkSurfaces(-145,85)[0].surface,'tarmac');
 assert.equal(L.walkSurfaces(-180,5)[0].surface,'gravel');
 assert.equal(PROFILE['sector-7'].tile,3.4);
 for(const r of L.EXPLORATION){
  const n=trailSamples(r.points,L.groundSample);
  assert.ok(n.every((s,i)=>s.y===L.groundSample(s.x,s.z)&&(!i||s.along>n[i-1].along)));
 }
});

test('the wagon body is solid and runs alongside, rather than across, the ravine route',async()=>{
 const {FREIGHT_CAR}=await import('../dist/m17-freight-yard.js');
 const {BUILT_SECTORS}=await import('../dist/m17-zones.js');
 // Quand la gare de fret (secteur 5) est reconstruite d'après la planche, ses wagons remplacent l'ancien.
 const wagons=BUILT_SECTORS.includes('sector-5')?cols.filter(o=>o.kind==='wagon'):[cols.find(o=>o.kind==='wagon de fret')];
 assert.ok(wagons.length>0&&wagons.every(o=>o&&o.height>4));
 if(!BUILT_SECTORS.includes('sector-5'))assert.ok(wagons[0].x===FREIGHT_CAR.x&&wagons[0].z===FREIGHT_CAR.z);
 for(const o of wagons){
  assert.equal(footprintContains(o,o.x,o.z),true);
  for(let z=-134;z<=-113;z+=.2)assert.equal(footprintContains(o,10,z,.39),false);
  assert.equal(footprintContains(o,10,-115,.39),false);
 }
});
