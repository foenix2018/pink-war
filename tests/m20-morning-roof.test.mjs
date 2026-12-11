import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {MORNING_ROOF,morningPavers,mountMorningPavers} from '../dist/m20-morning-roof.js';

test('roof pavers align to the existing deck, keeping metre scale, height and expansion joints',()=>{
 const r=MORNING_ROOF,tiles=morningPavers();
 assert.equal(tiles.length,210);
 assert.ok(r.x0> -5.74&&r.x1<5.74&&r.z0> -3.55&&r.z1<6.70);
 assert.ok(tiles.every(t=>t.x1-t.x0<1&&t.z1-t.z0<.8&&t.top<=.048&&t.top>.045));
 assert.equal(tiles.filter(t=>t.replacement).length,6);
 assert.ok(tiles.some(t=>t.x0<.55&&t.x1>.55&&t.z0< -1.65&&t.z1> -1.65));
 for(const [i,a] of tiles.entries())for(const b of tiles.slice(i+1)){
  assert.ok(a.x1<=b.x0||b.x1<=a.x0||a.z1<=b.z0||b.z1<=a.z0);
 }
});
test('pavers cost one mesh and finish without leaving data attached to the film',()=>{
 const scene=new T.Scene(),roof=mountMorningPavers(T,scene),[deck]=scene.children;
 assert.equal(scene.children.length,1);assert.equal(roof.triangles,2100);
 assert.equal(roof.tiles,210);assert.ok(deck.material.vertexColors);
 assert.ok(deck.geometry.attributes.position.array.every(Number.isFinite));
 assert.ok(deck.geometry.attributes.normal.getY(0)>.99);
 roof.dispose();assert.equal(scene.children.length,0);
});
