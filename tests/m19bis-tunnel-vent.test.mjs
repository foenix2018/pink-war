import test from 'node:test';
import assert from 'node:assert/strict';
import {EXTRACTION_SITES,EXTRACTION_MAX_X,extractionSpeed} from '../dist/m19bis-tunnel-vent.js';
import {TUNNEL_VENT_MESH} from '../dist/m19bis-tunnel-vent-mesh.js';
import {TUNNEL_CEILING,TUNNEL_ROUTE,TUNNEL_SHELL} from '../dist/m19bis-tunnel-plan.js';

test('three complete extraction fans stay against a continuous wall above the player',()=>{
 const wall=TUNNEL_SHELL[0];
 for(const p of EXTRACTION_SITES){
  assert.ok(p.x>=wall.x+wall.w/2);
  assert.ok(Math.abs(p.z-wall.z)+.92<wall.d/2);
  assert.ok(p.y-.92>1.5 && p.y+.92<TUNNEL_CEILING);
  assert.ok(p.x+Math.max(...Object.values(TUNNEL_VENT_MESH).flatMap(([v])=>v.filter((_,i)=>!(i%3))))<=EXTRACTION_MAX_X);
 }
 assert.equal(EXTRACTION_SITES.length,3);
 assert.ok(TUNNEL_ROUTE.every(([x])=>x-EXTRACTION_MAX_X>4));
});

test('Blender meshes are bounded and use valid triangles; only the named rotor depends on purge position',()=>{
 let faces=0;
 for(const [v,t] of Object.values(TUNNEL_VENT_MESH)){
  assert.equal(v.length%3,0);
  assert.equal(t.length%3,0);
  assert.ok(v.every(Number.isFinite));
  assert.ok(t.every(i=>Number.isInteger(i)&&i>=0&&i<v.length/3));
  faces+=t.length/3;
 }
 assert.ok(faces<1900 && faces>1000);
 assert.ok(extractionSpeed(2,1,0)>extractionSpeed(2,0,0));
 assert.ok(extractionSpeed(2,1,1)<extractionSpeed(2,0,1));
});
