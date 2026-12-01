import test from 'node:test';
import assert from 'node:assert/strict';
import {detailedRail,detailedCampaignProp,treeTrunk} from '../dist/precise-chapter-props.js';
import {segmentBox,solidParts} from '../dist/world-collision.js';
import {moveInArena} from '../dist/game-logic.js';
const shot=(x,y)=>[{x,y,z:-4},{x,y,z:4}];
test('the holes between the visible rail bars pass projectiles, not humanoid bodies',()=>{
 const r=detailedRail([-5,0,0],[5,0,0]);assert.equal(segmentBox(...shot(.8,.85),r),null);assert.notEqual(segmentBox(...shot(.8,.58),r),null);
 const e={x:.8,z:-2,elevation:0};moveInArena(e,0,4,.45,[r]);assert.ok(e.z<0);
});
test('diagonal handrails are not their enclosing square',()=>{
 const r=detailedRail([0,0,0],[5,2,5]);assert.equal(segmentBox({x:0,y:.58,z:4},{x:0,y:.58,z:5},r),null);
 assert.notEqual(segmentBox({x:2.5,y:1.58,z:0},{x:2.5,y:1.58,z:5},r),null);
});
test('console has real free space under its desk',()=>{
 const p=detailedCampaignProp({id:'x',x:0,y:0,z:0,w:4,d:3,h:3.3,material:'terminal'});
 assert.equal(segmentBox(...shot(0,.5),p),null);assert.notEqual(segmentBox(...shot(1.45,.5),p),null);assert.notEqual(segmentBox(...shot(0,1.02),p),null);
 assert.equal(segmentBox(...shot(0,2.5),p),null);
});
test('tree collision is circular and matches the modeled trunk',()=>{
 const t=treeTrunk({x:0,y:0,z:0,h:6});assert.equal(t.hx,.20);assert.equal(segmentBox({x:.19,y:1,z:.19},{x:.19,y:2,z:.19},t),null);assert.notEqual(segmentBox(...shot(0,1),t),null);
});
for(let n=14;n<=20;n++)test('M'+n+' visible props use physical parts rather than a single envelope',async()=>{
 const L=await import('../dist/m'+n+'-layout.js');const c=L.buildCollisions();
 for(const p of L.PROPS){const b=c.find(b=>b.id===p.id&&b.preciseParts);assert.ok(b,p.id);assert.ok([...solidParts([b])].length>=2,p.id);}
});
