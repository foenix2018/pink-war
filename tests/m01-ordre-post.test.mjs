import test from 'node:test';
import assert from 'node:assert/strict';
import {M01_ORDRE_STAGE as stage,M01_ORDRE_STATIONS as stations,m01GuardSectorWalkable} from '../dist/m01-ordre-post.js';
import {FIELD_SECTORS} from '../dist/m01bis-world.js';
import {fieldRoster} from '../dist/m01bis-field-data.js';
import {findJanusShelter,guardShelterValid} from '../dist/m08-defender-posts.js';
import {segmentBox} from '../dist/world-collision.js';

const [post]=stations;
function clearRoute(start,route){
 let a=start;
 for(const b of route){
  const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.1));
  for(let i=0;i<=n;i++)assert(m01GuardSectorWalkable(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,.29));
  a=b;
 }
}
test('N1 introduces one optional guard in its hostile viaduct field, clear of the existing robots',()=>{
 assert.equal(stage,15);assert.equal(stations.length,1);assert.equal(post.stage,stage);
 assert.equal(post.y,0);
 assert(m01GuardSectorWalkable(post.x,post.z,.32));
 clearRoute(post,post.route.map(([x,z])=>({x,z})));
 for(const {x,z} of fieldRoster(stage))assert(Math.hypot(x-post.x,z-post.z)>1.3);
 assert(Math.hypot(post.x-70.19,post.z+85.15)>5);
});
test('N1 guard can step off the exposed viaduct into complete cover using the actual shipped props',()=>{
 const obstacles=FIELD_SECTORS[stage].props.map(([x,z,hx,hz])=>({x,z,hx,hz,y:0,height:Math.min(1.75,.78+Math.max(hx,hz)*.16),kind:'cover'}));
 const threat={x:69.5,y:1.55,z:-86.5};
 assert(!obstacles.some(w=>segmentBox(threat,{x:post.x,y:1.27,z:post.z},w)!==null));
 const [x0,x1,z0,z1]=post.bounds, area={bounds:post.bounds};
 const result=findJanusShelter({...post,index:0},area,[],{obstacles},threat,{
  area,walkable:p=>p.x>=x0&&p.x<=x1&&p.z>=z0&&p.z<=z1&&m01GuardSectorWalkable(p.x,p.z,.29)
 });
 assert(result&&guardShelterValid({...post,index:0},result,threat));
 clearRoute(post,result.route);
});
