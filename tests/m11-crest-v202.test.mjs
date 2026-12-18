import test from 'node:test';
import assert from 'node:assert/strict';
import {FLOORS,ROUTE,buildCollisions} from '../dist/m11-layout.js';
import {CREST_APPROACH_RAILS,WEST_TOWER} from '../dist/m11-crest-v202-spec.js';
import {attachM11ControlTowers,planM11ControlTowers} from '../dist/m11-control-towers.js';
import {m11OpenRailCollision} from '../dist/m11-open-rails.js';
import {segmentBox,traceShotCollider} from '../dist/world-collision.js';
test('all five new rail runs follow solid walking surfaces',()=>{
 for(const [a,b] of CREST_APPROACH_RAILS)for(let i=0;i<=20;i++){
  const t=i/20,x=a[0]+(b[0]-a[0])*t,z=a[2]+(b[2]-a[2])*t;
  assert.ok(FLOORS.some(f=>f.height===25&&x>=f.x1-.025&&x<=f.x2+.025&&z>=f.z1-.025&&z<=f.z2+.025),[x,z]);
 }
});
test('new rails stop movement but do not obstruct the stair to relay approach',()=>{
 const solids=buildCollisions().filter(c=>CREST_APPROACH_RAILS.some(([a,b])=>{
  const q=m11OpenRailCollision(a,b,'crest');return c.x===q.x&&c.z===q.z&&c.hz===q.hz&&c.kind===q.kind;
 }));
 assert.equal(solids.length,5);
 for(let i=10;i<14;i++){
  const a=ROUTE[i],b=ROUTE[i+1];let to=([x,y,z])=>({x,y:y+.8,z});
  for(const s of solids)assert.equal(segmentBox(to(a),to(b),s),null);
 }
 const [a,b]=CREST_APPROACH_RAILS[0]; const c=m11OpenRailCollision(a,b,'crest'),z=-38;
 assert.ok(traceShotCollider({x:-46,y:26.08,z},{x:-48,y:26.08,z},c));
 assert.equal(traceShotCollider({x:-46,y:25.78,z},{x:-48,y:25.78,z},c),null);
});
test('west fallback control tower is vertical and east art can render independently',()=>{
 const [w]=planM11ControlTowers();
 for(const slice of w.sections){
  const xs=slice.map(v=>v[0]),zs=slice.map(v=>v[2]);
  assert.ok(Math.abs((Math.min(...xs)+Math.max(...xs))/2-WEST_TOWER.x)<.001);
  assert.ok(Math.abs((Math.min(...zs)+Math.max(...zs))/2-WEST_TOWER.z)<.001);
 }
 const k={sector(){},quad(){},rod(){},cylinder(){}};
 assert.equal(attachM11ControlTowers(k,{low:true,only:0}).towers,1);
 assert.equal(attachM11ControlTowers(k,{low:true,only:1}).towers,1);
});
