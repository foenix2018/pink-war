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

import {movingBarrierParts,movingTrailerParts} from '../dist/m03-movable-physics.js';
import {panelSnapshot} from '../dist/rendered-door-collisions.js';
import {vehicleFootprintHits} from '../dist/world-collision.js';
test('M03 barrier follows the animated angle and does not create an invisible solid wall below it',()=>{
 const make=amount=>panelSnapshot([{id:'barriere',amount,closed:{x:0,z:-34,y:0,hx:9,hz:.1,height:1.3},parts:movingBarrierParts(amount)}]).parts;
 const hit=(parts,y)=>parts.some(b=>segmentBox({x:0,y,z:-36},{x:0,y,z:-32},b)!==null);
 assert.ok(hit(make(0),1.2));assert.equal(hit(make(0),.5),false);assert.equal(hit(make(1),1.2),false);
});
test('M03 trailer cargo floor leaves open air between chassis and wheels',()=>{
 const entries=panelSnapshot([{id:'remorque',amount:0,closed:{x:80,z:-51,y:0,hx:6.5,hz:1.4,height:3.6},parts:movingTrailerParts(0)}]).parts;
 const c=Math.cos(.1),s=Math.sin(.1),a={x:80-2*c-3*s,y:.2,z:-51+2*s-3*c},b={x:80-2*c+3*s,y:.2,z:-51+2*s+3*c};
 assert.ok(!entries.some(p=>segmentBox(a,b,p)!==null));assert.ok(entries.some(p=>segmentBox({...a,y:2},{...b,y:2},p)!==null));
});
test('oriented ambulance avoids false collision at the empty corners of its hull',()=>{
 const van={x:0,z:0,y:.3,height:2.7,hx:1.15,hz:2.9,collisionYaw:Math.PI/4};
 assert.equal(vehicleFootprintHits(van,{x:2.5,z:-2.5,y:0,hx:.1,hz:.1,height:2}),false);
 assert.ok(vehicleFootprintHits(van,{x:1,z:1,y:0,hx:.1,hz:.1,height:2}));
});
