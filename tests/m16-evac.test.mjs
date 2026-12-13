import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m16-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {EVAC_AIRFRAME,EVAC_HANGAR,EVAC_LINK,EVAC_PAD,EVAC_VIEWS,evacColliders} from '../dist/m16-evac-plan.js';
const cols=L.buildCollisions({gateOpen:true}),traversal=L.createTraversal();
function start(x,z){
 const g=new ArenaGame(cols,()=>.4,traversal);
 g.nextWave=-1;g.mode='campaign';
 Object.assign(g.player,{x,z,elevation:traversal.height(x,z,0,12.25),grounded:true,verticalSpeed:0});
 return g;
}
function stepTo(g,x,z,limit=1100){
 for(let f=0;f<limit;f++){
  const dx=x-g.player.x,dz=z-g.player.z,dist=Math.hypot(dx,dz);
  if(dist<.27&&Math.abs(g.player.elevation-12)<.19)return;
  const yaw=Math.atan2(-dx,-dz);
  g.step(1/60,{x:0,z:-Math.min(1,dist*2.7),yaw,moveYaw:yaw});
 }
 assert.fail(JSON.stringify({wanted:[x,z,12],actual:[g.player.x,g.player.z,g.player.elevation]}));
}
test('la sortie sous auvent et les virages vers l’héliport restent de plain-pied',()=>{
 assert.equal(EVAC_VIEWS.length,4);assert.ok(EVAC_LINK.some(v=>v.kind==='roof'&&v.y>16));
 for(const p of evacColliders())assert.deepEqual(cols.find(q=>q.id===p.id),p);
 const g=start(105,40.5);
 for(const [x,z] of [[105,46],[105,56],[105,63],[105,87],[118,87],[135,87],[135,101],[135,110]])stepTo(g,x,z);
 for(const [x,z] of [[135,101],[135,87],[118,87],[105,87],[105,63],[105,56],[105,43]])stepTo(g,x,z);
});
test('le hangar reste ouvert et l’appareil garde son emplacement dans la mission',()=>{
 const A=EVAC_AIRFRAME,m=L.MACHINES.find(v=>v.id==='aircraft');
 assert.deepEqual([A.x,A.y,A.z,A.boundX,A.boundZ],[m.x,m.y,m.z,m.w*.5,m.d*.5]);
 assert.ok(EVAC_HANGAR.openW>8);
 const g=start(149.26,108.7);stepTo(g,160.19,108.7,560);stepTo(g,149.6,108.7,560);
 const evac=L.INTERACTIONS.find(v=>v.id==='evac'),extract=L.INTERACTIONS.find(v=>v.id==='extract');
 assert.deepEqual([evac.x,evac.z,evac.y],[EVAC_PAD.x,EVAC_PAD.z,EVAC_PAD.h]);
 assert.deepEqual([extract.x,extract.z,extract.y],[135,101,12]);
 assert.equal(L.HOLDS.evac,30);assert.equal(L.HOLDS.extract,35);
 assert.ok(!cols.some(o=>o.id?.startsWith('m16-portal-evac-solid-')));
 assert.equal(L.walkSurfaces(105,52)[0].surface,'concrete');
});
