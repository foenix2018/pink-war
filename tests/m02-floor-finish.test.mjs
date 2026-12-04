import test from 'node:test';
import assert from 'node:assert/strict';
import {ROOMS,roomAt,extensionObstacles} from '../dist/m02-extension-layout.js';
import {FLOOR_FOLEY,M02_FLOOR_INLAYS,finishM02Floors,m02GroundSurface} from '../dist/m02-floor-finish.js';
import {walkingSurface} from '../dist/surface-steps.js';

test('M02: floor treatments stay inside the ten authored zones',()=>{
 assert.deepEqual(Object.keys(FLOOR_FOLEY).sort(),ROOMS.map(r=>r.id).sort());
 for(const p of M02_FLOOR_INLAYS){
  const r=ROOMS.find(r=>r.id===p.area);
  assert.ok(p.x1<p.x2&&p.z1<p.z2);
  assert.ok(p.x1>r.x1&&p.x2<r.x2&&p.z1>r.z1&&p.z2<r.z2,p.area+':'+p.finish);
  assert.equal(roomAt((p.x1+p.x2)/2,(p.z1+p.z2)/2),p.area);
 }
});

test('M02: foley follows the floor, then the actual elevated support overrides it',()=>{
 for(const [x,z,type] of [[0,77,'tarmac'],[0,79.48,'metal'],[-9,87.92,'metal'],[-3,84,'concrete'],[16,84,'concrete'],[16,90.34,'metal'],[34,86.1,'metal'],[43,92,'metal'],[0,-78,'concrete'],[0,-86,'concrete'],[-22,-93,'metal'],[27,-89.7,'concrete'],[45,-91,'metal'],[0,10,'tarmac'],[11,10,'concrete']]){
  assert.equal(m02GroundSurface({x,z}),type,`${x},${z}`);
 }
 const cover={x:0,z:0,hx:1,hz:1,y:0,height:1,surface:'wood'};
 assert.equal(walkingSurface({player:{x:0,z:0,elevation:1},obstacles:[cover]},{ground:m02GroundSurface}),'wood');
 assert.equal(walkingSurface({player:{x:0,z:0,elevation:0},obstacles:[cover]},{ground:m02GroundSurface}),'tarmac');
});

test('M02: drain geometry is batched, flat and independent of collision in both quality tiers',()=>{
 const M=new Proxy({},{get:(_,key)=>key});
 const before=extensionObstacles();
 for(const low of [false,true]){
  const tiles=[],bits=[];
  const stats=finishM02Floors({M,low,floorRect:(...a)=>tiles.push(a),piece:(...a)=>bits.push(a)});
  assert.equal(stats.areas,10); assert.equal(tiles.length,M02_FLOOR_INLAYS.length);
  assert.ok(stats.slots>140&&stats.slots<320);
  assert.ok(tiles.every(([m,,,,,y])=>m&&y>=.02&&y<=.030));
  assert.ok(bits.every(([m,,y,,,h])=>m&&y<=.031&&h<3));
 }
 assert.deepEqual(extensionObstacles(),before);
});

test('clinic vinyl has a narrow welded edge on each side, without changing footsteps',()=>{
 const border=M02_FLOOR_INLAYS.find(p=>p.finish==='clinic');
 const inside=M02_FLOOR_INLAYS.find(p=>p.finish==='clinicInset');
 assert.equal(border.area,inside.area);
 const widths=[inside.x1-border.x1,border.x2-inside.x2,inside.z1-border.z1,border.z2-inside.z2];
 assert.ok(widths.every(w=>Math.abs(w-.045)<1e-8),widths);
 for(const x of [border.x1+.015,inside.x1+.10,inside.x2-.10,border.x2-.015])
  assert.equal(m02GroundSurface({x,z:(inside.z1+inside.z2)/2}),'concrete');
});
