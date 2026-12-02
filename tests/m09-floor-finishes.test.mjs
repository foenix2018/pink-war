import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {parsePWM} from '../dist/blender-models.js';
import {DATA,walkSurfaces,linkPoint,createTraversal} from '../dist/m09-layout.js';
import {gardenSurface,GARDEN_FLOORS,splitGardenDeck} from '../dist/m09-floor-finishes.js';

test('terraces and walkway steps preserve the Blender geometry and add each of the six floor finishes',()=>{
 for(const name of ['gardens-low','gardens']){
  const bin=gunzipSync(readFileSync(new URL('../dist/assets/m09/'+name+'.pwm.gz',import.meta.url))),buf=bin.buffer.slice(bin.byteOffset,bin.byteOffset+bin.byteLength);
  const source=parsePWM(T,buf).primitives.find(p=>p.material==='deck');
  const layers=splitGardenDeck(T,source.geometry);
  assert.equal(layers.length,7,name);
  assert.equal(layers.reduce((n,p)=>n+p.triangles,0),source.triangles,name);
  for(const p of layers){
   assert.ok(p.triangles>20,p.material);
   assert.equal(source.geometry.attributes.position,p.geometry.attributes.position);
   assert.equal(source.geometry.attributes.normal,p.geometry.attributes.normal);
   assert.equal(source.geometry.attributes.uv,p.geometry.attributes.uv);
  }
  const original=new Map();
  const count=(p,delta)=>{const ar=p.geometry.index.array;for(let i=0;i<ar.length;i+=3){const key=ar[i]+','+ar[i+1]+','+ar[i+2];const n=(original.get(key)||0)+delta;if(n)original.set(key,n);else original.delete(key);}};
  count(source,1);for(const p of layers)count(p,-1);
  assert.equal(original.size,0);
 }
});
test('the ground family is chosen at the actual altitude, not the terrace below it',()=>{
 for(const p of DATA.platforms){
   assert.equal(gardenSurface({x:p.x,z:p.z,elevation:p.y}),GARDEN_FLOORS[p.id].surface,p.id);
   assert.ok(walkSurfaces(p.x,p.z).some(s=>s.id===p.id&&s.surface===GARDEN_FLOORS[p.id].surface));
 }
 const route=DATA.links.find(l=>l.id==='control-liberation'),p=linkPoint(route,.43);
 assert.equal(gardenSurface({x:p.x,z:p.z,elevation:p.height}),'metal');
});


test('the elapsed mission clock does not expand walkable discs into empty air',()=>{
 const t=createTraversal();
 for(const elapsed of [1,44,900]){
  assert.deepEqual(t.surfaces(151,0,elapsed),[]);
  assert.deepEqual(t.surfaces(-105,112,elapsed),t.surfaces(-105,112,0));
 }
});

test('pause correctly names the current chapter',()=>{
 const script=readFileSync(new URL('../dist/niveau9.js',import.meta.url),'utf8');
 assert.match(script,/createPauseMenu\(\{title:'09 — LES JARDINS SUSPENDUS'/);
});
