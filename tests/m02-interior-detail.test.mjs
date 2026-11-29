import test from 'node:test';
import assert from 'node:assert/strict';
import {INTERIOR_CATALOG,interiorPlacements,detailInterior} from '../dist/m02-interior-detail.js';
import {roomAt} from '../dist/m02-extension-layout.js';
test('interior props are bounded by room and model budgets',()=>{
 for(const low of [true,false]){
  const p=interiorPlacements(low);
  for(const [key,places] of Object.entries(p)){
   assert.ok(places.every(o=>[o.x,o.y,o.z,o.yaw].every(Number.isFinite)&&roomAt(o.x,o.z)));
   assert.ok(places.length*INTERIOR_CATALOG[key].triangles<=30000);
  }
  assert.equal(roomAt(p.medkit[0].x,p.medkit[0].z),'dispensaire');
  assert.equal(roomAt(p.parts[0].x,p.parts[0].z),'radio');
 }
 assert.ok(interiorPlacements(true).camera.length<interiorPlacements(false).camera.length);
});
test('interior finishes are batched, finite and use fewer pieces on compact devices',()=>{
 const M=Object.fromEntries(['dark','steel','black','tarpAmber','helixWhite'].map(k=>[k,k]));
 const run=low=>{let calls=0;const n=detailInterior({M,low,piece(m,...args){assert.ok(m);assert.ok(args.every(Number.isFinite));calls++;}});assert.equal(n,calls);return n;};
 assert.ok(run(true)<run(false));
});
