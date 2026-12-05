import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {bodyOverlapsHeight,footprintContains,segmentBox} from '../dist/world-collision.js';
import {resolveControl} from '../dist/world-controls-audio.js';
import {usesStation} from '../dist/m16-objectives.js';

for(const [chapter,expected] of [[17,1],[18,2],[19,4]]){
 test('N'+chapter+' mounted switchgear stays reachable from the original approach and shares the sound origin',async()=>{
  const L=await import('../dist/m'+chapter+'-layout.js');
  const solids=L.buildCollisions(),stations=L.objectiveStations();
  assert.equal(stations.filter(s=>s.mount).length,expected);
  for(const [i,s] of stations.entries()){
   if(!s.mount)continue;
   const body=solids.find(o=>o.id==='m'+chapter+'-console-'+s.id);
   assert.equal(body.kind,'commande murale');
   const p={...s.face,elevation:s.y,bodyHeight:1.75};
   assert.equal(usesStation(p,s),true,s.id);
   assert.ok(!solids.some(o=>!o.noCollision&&!o.walkableSurface&&bodyOverlapsHeight(p,o)&&footprintContains(o,p.x,p.z,.47)),s.id);
   const from={x:s.x,y:s.y+1.15,z:s.z},back={x:s.x-s.dx*.37,y:from.y,z:s.z-s.dz*.37};
   assert.ok(solids.some(o=>o!==body&&segmentBox(from,back,o)!==null),'real supporting wall: '+s.id);
   const target=L.guideTarget(i,{...L.GUIDES[i].at(-1),elevation:s.y});
   assert.deepEqual(target,{...s.face,y:s.y});
   const audio=resolveControl(L.INTERACTIONS[i],L);
   assert.equal(audio?.x,s.x);assert.equal(audio?.z,s.z);
   assert.equal(new ArenaGame(solids,()=>.5,L.createTraversal()).groundHeight(p.x,p.z,p.elevation),s.y);
  }
 });
}
