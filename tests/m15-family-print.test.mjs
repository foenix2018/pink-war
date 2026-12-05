import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {FAMILY_CONSOLE,FAMILY_PRINT,familyDrawingGeometry} from '../dist/m15-family-memory.js';

test('the printed family picture fits on its physical support without occupying the approach',()=>{
 const f=FAMILY_PRINT;
 assert.ok(f.tilt<-.10&&f.tilt>-.26);
 const centre=FAMILY_CONSOLE.z+f.zOffset;
 const excursion=.31*Math.abs(Math.sin(f.tilt))+.083;
 assert.ok(Math.abs(centre-FAMILY_CONSOLE.z)+excursion<FAMILY_CONSOLE.hz);
 assert.ok(f.width<.9&&f.height<.5);
});

test('the original drawing texture remains fully UV mapped to a folded tabletop sheet',()=>{
 const g=familyDrawingGeometry(T),uv=g.attributes.uv.array,p=g.attributes.position;
 g.computeBoundingBox();
 assert.equal(g.index.count/3,40);
 assert.ok(g.boundingBox.min.z>=0&&g.boundingBox.max.z>.044&&g.boundingBox.max.z<.05);
 assert.ok(uv.includes(0)&&uv.includes(1)&&[...uv].every(v=>v>=0&&v<=1));
 assert.ok(p.count===30&&[...g.attributes.normal.array].every(Number.isFinite));
 g.dispose();
});
