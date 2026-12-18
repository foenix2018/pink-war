import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as L from '../dist/m13-layout.js';
import {coastalPlan,SEA} from '../dist/m13-archipel.js';

test('Vesper · douze plateformes conservées avec le quartier civil et ses propres appuis',()=>{
 const plan=coastalPlan(L);
 assert.deepEqual(plan,coastalPlan(L));
 assert.deepEqual(plan.decks.slice(0,-1),[...L.FLOORS,...L.ANNEXES]);
 assert.equal(plan.decks.length,12);
 assert.equal(plan.decks.at(-1).id,'civic');
 assert.equal(L.INTERACTIONS.length,22);
 assert.equal(L.RAMPS.length,4);
});
test('Vesper · le relief respecte les emprises de tous les planchers et des rampes',()=>{
 const {rocks}=coastalPlan(L);
 assert.ok(rocks.length>200);
 for(const r of rocks){
  assert.ok(Number.isFinite(r.top)&&r.top>SEA);
  for(const f of [...L.DECKS,...L.ANNEXES,...L.RAMPS]){
   if(r.x+1.75*r.w<f.x1||r.x-1.75*r.w>f.x2||r.z+1.75*r.d<f.z1||r.z-1.75*r.d>f.z2)continue;
   assert.ok(r.top<=(f.height??Math.min(f.y0,f.y1))-1.39);
  }
 }
});
test('Vesper · textures locales compactes et même décor dans la campagne et le drone',()=>{
 let total=0;
 for(const n of ['vesper','houle','rides','embruns']){
  const b=readFileSync(new URL('../dist/assets/m13/archipel/'+n+'.webp',import.meta.url));
  assert.equal(b.toString('ascii',8,12),'WEBP');total+=b.length;
 }
 assert.ok(total<750000);
 for(const n of ['m13-drone','niveau13'])assert.match(readFileSync(new URL('../dist/'+n+'.js',import.meta.url),'utf8'),/m13-art\.js\?v=284/);
});
