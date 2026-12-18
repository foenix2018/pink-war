import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
import {forestFootSurface,forestGroundSurface,FOREST_KIND_SURFACE} from '../dist/forest-foot-surface.js';
import {m07FootKind} from '../dist/m07-foot-kind.js';
import {footSurface,SURFACE_CLIPS} from '../dist/surface-steps.js';
import {GARDEN_FLOORS,gardenSurface} from '../dist/m09-floor-finishes.js';
import {INTERIOR} from '../dist/m17-floor-spec.js';
import * as L from '../dist/m07-layout.js';

test('Chapter 7 footsteps follow the terrain drawn under the boots',()=>{
  assert.deepEqual([...FOREST_KIND_SURFACE],['grass','gravel','stone','concrete']);
  const at=(x,z,elevation=0)=>{const k=m07FootKind(x,z,elevation);return forestGroundSurface(L.areaAt(x,z),k.kind,k);};
  assert.equal(at(-40,60),'grass');                 // woodland under the canopy
  assert.equal(at(-48,8),'gravel');                 // path
  assert.equal(at(-22,6),'water');                  // the ford, wading
  assert.equal(at(50,-25),'concrete');              // Centre de la Cascade
  assert.equal(at(55,-2),'concrete');               // extraction court
  assert.equal(forestGroundSurface('sousbois',0,{raised:true}),'concrete'); // on masonry above the ground
  // The area table the earlier test relies on is unchanged.
  assert.equal(forestFootSurface('grotte'),'concrete');assert.equal(forestFootSurface('sousbois'),'gravel');
  const seen=new Set();
  for(let x=-95;x<=95;x+=5)for(let z=-95;z<=95;z+=5){const s=at(x,z);assert.ok(SURFACE_CLIPS[s],s);seen.add(s);}
  for(const s of ['grass','gravel','stone','water','concrete'])assert.ok(seen.has(s),'never heard: '+s);
  // Water only near the river, and the same cell always gives the same answer (cache).
  assert.deepEqual(m07FootKind(-22,6),m07FootKind(-22,6));
});

test('Tiles and worn stone are heard as stone; every floor sound declared by a chapter has a recording',()=>{
  assert.equal(GARDEN_FLOORS.meeting.surface,'stone');assert.equal(GARDEN_FLOORS.liberation.surface,'stone');
  assert.equal(GARDEN_FLOORS.access.surface,'concrete');
  const meeting=GARDEN_FLOORS.meeting,pos={x:0,z:0,elevation:0};assert.ok(meeting&&pos);
  assert.equal(gardenSurface({x:1e4,z:1e4,elevation:0}),'metal');
  assert.equal(INTERIOR['sector-3'].sound,'stone');
  // Every sound / surface string authored in a floor table must be playable (known recording or alias).
  let checked=0;
  for(const file of readdirSync(new URL('../dist/',import.meta.url)).filter(f=>/^m\d+.*(floor|ground).*\.js$/.test(f))){
    const source=readFileSync(new URL('../dist/'+file,import.meta.url),'utf8');
    for(const [,value] of source.matchAll(/(?:sound|surface):\s*'([a-z]+)'/g)){assert.ok(footSurface(value),file+' '+value);checked++;}
  }
  assert.ok(checked>40);
});
