import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m16-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {MED_ASSETS} from '../dist/m16-medical-meshes.js';
import {MEDICAL_WAY,MEDICAL_LINK,MEDICAL_WINDOW,MEDICAL_VIEWS,medicalStructureColliders,bedsideColliders,medicalLinkSupersedes,medicalLinkHasOldIsland} from '../dist/m16-medical-plan.js';

test('la liaison couverte mène aux soins et à la sortie sans saut dans les deux sens',()=>{
 const c=L.buildCollisions();
 for(const a of medicalStructureColliders())assert.deepEqual(c.find(p=>p.id===a.id),a);
 for(const a of MEDICAL_LINK.filter(p=>p.id.startsWith('paroi')))assert.ok(Math.abs(a.z-70)-a.d*.5>4.1);
 assert.ok(L.signaturePlan().frames.every(p=>!medicalLinkSupersedes(p.id)));
 assert.ok(L.densityPlan().islands.every(p=>!medicalLinkHasOldIsland(p)));
 const g=new ArenaGame(c,()=>.5,L.createTraversal());
 Object.assign(g,{state:'playing',mode:'campaign',nextWave:Infinity,spawnTimer:Infinity});
 Object.assign(g.player,{x:-105,z:70,elevation:12,grounded:true});
 for(const [x,z] of [...MEDICAL_WAY,...MEDICAL_WAY.slice().reverse()]){
  for(let n=0;n<1600;n++){
   const dx=x-g.player.x,dz=z-g.player.z,d=Math.hypot(dx,dz);if(d<.24)break;
   const yaw=Math.atan2(-dx,-dz);g.step(.025,{x:0,z:-Math.min(1,d*3),yaw,moveYaw:yaw,sprint:false});
  }
  assert.ok(Math.hypot(g.player.x-x,g.player.z-z)<.27,JSON.stringify([x,z,g.player.x,g.player.z]));
  assert.ok(Math.abs(g.player.elevation-12)<.10);
 }
});
test('les brancards et chariots ont des volumes réduits et la vitre sépare réellement le poste',()=>{
 const c=L.buildCollisions();
 const beds=L.PROPS.filter(p=>p.material==='medbed');
 assert.equal(beds.length,4);
 for(const p of beds)for(const a of bedsideColliders(p))assert.deepEqual(c.find(o=>o.id===a.id),a);
 assert.equal(c.filter(p=>p.kind==='medbed').length,beds.length);
 const win=L.WALLS.find(p=>p.id===MEDICAL_WINDOW);
 assert.ok(c.some(o=>o.kind==='wall'&&o.x===win.x&&o.z===win.z&&o.height===win.h));
 const scan=L.objectiveStations().find(p=>p.id==='scan');
 assert.deepEqual(scan.face,{x:-45.33,z:78});
 assert.equal(scan.number,6);
 assert.equal(MEDICAL_VIEWS.length,3);
 for(const o of Object.values(MED_ASSETS)){
  assert.ok(o.i.length>100&&o.i.length%3===0);assert.ok(o.i.every(i=>i<o.p.length/3));
  assert.ok(o.p.every(Number.isFinite));
 }
});
