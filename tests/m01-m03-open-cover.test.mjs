import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {createLevel1Obstacles} from '../dist/level1-layout.js';
import {FENCE_GAPS,m01FenceShotShape,splitM01Fence} from '../dist/m01-fence-shots.js';
import {STREET_COT_COLLIDERS} from '../dist/m02-street-cots.js';
import {extraObstacles} from '../dist/m03-layout.js';
import {traceShotCollider,segmentBox} from '../dist/world-collision.js';

const hit=(c,a,b)=>traceShotCollider(a,b,c)!==null;
test('Vesper fence keeps the real two access gaps and stops shots only on posts and top bars',()=>{
 const fences=createLevel1Obstacles().filter(b=>b.fence).map(b=>m01FenceShotShape(b));assert.equal(fences.length,4);
 for(const c of fences){
  const along=c.hx>c.hz,key=along?'x':'z',size=along?'hx':'hz',s=c[key]-c[size];
  const ray=(t,y)=>[-.5,.5].map(off=>along?{x:t,y,z:c.z+off}:{x:c.x+off,y,z:t});
  assert.ok(segmentBox(...ray(s+1,.78),c)!==null);
  assert.equal(hit(c,...ray(s+1,.78)),false);
  assert.ok(hit(c,...ray(Math.trunc(s)+3,.78)));assert.ok(hit(c,...ray(s+1,.98)));
  for(const g of FENCE_GAPS.filter(o=>o.axis===key&&o.fixed===c[along?'z':'x'])){
   const siblings=splitM01Fence(c);assert.equal(siblings.length,2);
   assert.ok(siblings.every(b=>!hit(b,...ray((g.from+g.to)/2,.98))),g.id);
   assert.ok(siblings.every(b=>segmentBox(...ray((g.from+g.to)/2,.20),b)===null),g.id);
  }
 }
});

test('street cots leave empty space under the canvas but stop shots on it and preserve walk collisions',()=>{
 assert.equal(STREET_COT_COLLIDERS.length,3);
 for(const c of STREET_COT_COLLIDERS){
  const ray=y=>[-1.2,1.2].map(z=>({x:c.x,y,z:c.z+z}));
  assert.equal(hit(c,...ray(.24)),false);
  assert.ok(hit(c,...ray(.398)));
  const actor={x:c.x,z:c.z-1.6,elevation:0};
  moveInArena(actor,0,3.2,.55,[c]);assert.ok(actor.z<c.z-1.5);
 }
});

test('the two Convoy factory racks allow shots through an empty shelf bay, not a loaded crate',()=>{
 const racks=extraObstacles().filter(o=>o.look==='factory-rack');assert.equal(racks.length,2);
 for(const c of racks){
  const p=c.shotParts.find(p=>p.height>.2&&p.height<.8&&p.y>.1&&p.y<.3);
  assert.ok(p);
  const ray=(x,y)=>[-1,1].map(s=>({x,y,z:c.z+s}));
  assert.ok(hit(c,...ray(p.x,p.y+p.height/2)));
  assert.equal(hit(c,...ray(c.x-.3,.95)),false);
  const g=new ArenaGame([c],()=>.5,{routes:[],lifts:[],height:()=>0,surfaces:()=>[],bounds:{min:-200,max:200}});
  g.nextWave=Infinity;g.toSpawn=0;
  g.bullets.push({id:900,x:c.x-.3,y:.95,z:c.z-1,vx:0,vy:0,vz:100,life:2,damage:20,splash:0,hostile:false,weapon:'vortex'});
  g.step(.025,{});assert.equal(g.bullets.length,1);
 }
});
