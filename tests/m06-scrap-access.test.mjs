import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildCollisions,INTERACTIONS} from '../dist/m06-layout.js';
import {m06GroundSurface,scrapAccessContains} from '../dist/m06-floor-finish.js';

test('the repaired path follows the six-metre breach and reuses the actual press access',()=>{
 const obstacles=buildCollisions();
 for(const [x,z] of [[-30,84],[-40,84],[-47.6,84],[-48.5,79.7],[-50.8,73],[-51.6,67],[-51.5,58],[-55.5,58.4]])
   assert.ok(!obstacles.some(b=>b.height>0&&b.y<.5&&Math.abs(x-b.x)<b.hx+.29&&Math.abs(z-b.z)<b.hz+.29),[x,z]);
 for(const [x,z] of [[-30.5,84],[-40,84],[-47.6,84],[-48.5,79.7],[-50.8,73]]){
  assert.ok(scrapAccessContains(x,z),[x,z]);assert.equal(m06GroundSurface({x,z,elevation:0}),'concrete');
 }
 assert.equal(m06GroundSurface({x:-74,z:77,elevation:0}),'gravel');
 assert.deepEqual(INTERACTIONS.filter(x=>x.id==='cle').map(({x,z})=>[x,z]),[[-56,58.6]]);
});

test('the new pickup is physical and only the badge hides after interaction',()=>{
 const s=readFileSync(new URL('../dist/m06-art.js',import.meta.url),'utf8');
 assert.match(s,/it\.id==='cle'\?.*createPressKey\(g\)/);
 assert.match(s,/Clé de chantier/);
 assert.match(s,/setState\(done\)\{key\.visible=!done;\}/);
 assert.doesNotMatch(s,/d\.gem|const gem = new T.Mesh/);
});
