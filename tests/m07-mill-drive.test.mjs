import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {MILL,terrainHeight} from '../dist/foret.js';
import {m07MillDriveDatum,m07MillDriveColliders} from '../dist/m07-mill-drive.js';
import {m07ModelAnchors} from '../dist/m07-blender-models.js';
import {INTERACTIONS,buildCollisions,createTraversal} from '../dist/m07-layout.js';
import {moveInArena} from '../dist/game-logic.js';

test('Blender mill gears and stone fit the physical original wheel axis',()=>{
 const b=readFileSync(new URL('../dist/assets/m07-moulin/transmission-ancienne.glb',import.meta.url));
 const j=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
 assert.equal(b.toString('ascii',0,4),'glTF');assert.match(j.asset.generator,/Blender/);
 assert.ok(j.materials.some(m=>m.name.includes('meulier'))&&j.materials.some(m=>m.name.includes('paliers')));
 assert.ok(b.length<500000);
 const d=m07MillDriveDatum(MILL,terrainHeight),[old]=m07ModelAnchors(MILL,{},{},terrainHeight).wheel;
 assert.deepEqual([d.wheelX,d.y,d.z],old.slice(0,3));
 assert.ok(d.x+.045<d.wheelTip&&d.x+2.14>d.wheelTip);
});
test('drive bodies are low-profile and neither the mill entrance nor valve approach is occluded',()=>{
 const obs=buildCollisions(),walk=createTraversal(),coupling=m07MillDriveColliders(MILL,terrainHeight);
 for(const p of coupling){assert.ok(p.height>1.3&&p.height<2.1);assert.ok(obs.some(o=>o.id===p.id));}
 const f=[{x:12.10,z:-21.44},{x:12.10,z:-24.85},{x:8.55,z:-24.80}];
 for(const points of [f,[...f].reverse()]){
  const p={...points[0],grounded:true,elevation:0};
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i];
   for(let j=1;j<=24;j++){
    const v=j/24,x=a.x+(b.x-a.x)*v,z=a.z+(b.z-a.z)*v;
    p.elevation=walk.height(p.x,p.z);moveInArena(p,x-p.x,z-p.z,.55,obs);
    assert.ok(Math.hypot(p.x-x,p.z-z)<.095);
   }
  }
 }
 assert.equal(INTERACTIONS.filter(e=>e.id==='vanne').length,1);
});
