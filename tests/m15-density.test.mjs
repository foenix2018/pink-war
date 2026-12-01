import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m15-layout.js';
import {segmentBox} from '../dist/world-collision.js';
test('M15 gate blocks movement and projectile trace until unlocked, then its leaf collider disappears',()=>{
 const d=L.ACCESS_DOOR,closed=L.buildCollisions(),opened=L.buildCollisions({open:[d.id]}),leaf=closed.find(c=>c.id===d.id);
 assert.ok(leaf);assert.equal(opened.some(c=>c.id===d.id),false);
 const a={x:d.centre,z:d.fixed+2,y:d.y+1.4},b={x:d.centre,z:d.fixed-2,y:d.y+1.4};
 assert.notEqual(segmentBox(a,b,leaf),null);
 assert.ok(opened.some(c=>c.id==='access-jamb-1'));
});
