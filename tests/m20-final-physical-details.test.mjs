import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {Assembly} from '../dist/geo.js';
import {STORY_PROPS,buildCollisions} from '../dist/m20-layout.js';
import {FAREWELL_DURATION,farewellCamera,farewellPose,QUIET_RELAYS,quietRelayColliders} from '../dist/m20-farewell-rules.js';
import {dressM20LastLine,fitM20Separator} from '../dist/m20-last-line-details.js';
import {dressQuietRelayHarness} from '../dist/m20bis-quiet-cabinets.js';

const find=id=>STORY_PROPS.find(p=>p.id===id);
function instrument(p){
 const parts=[];
 const inside=(x,y,z,rx=0,ry=0,rz=0)=>{
  assert.ok(Math.abs(x-p.x)+rx<=p.w/2+1e-8,'x outside '+p.id);
  assert.ok(Math.abs(z-p.z)+rz<=p.d/2+1e-8,'z outside '+p.id);
  assert.ok(y-ry>=p.y-1e-8&&y+ry<=p.y+p.h+1e-8,'y outside '+p.id);
  parts.push({x,y,z});
 };
 return {parts,rounded:(x,y,z,a,b,c)=>inside(x,y,z,a/2,b/2,c/2),cyl:(x,y,z,r,h)=>inside(x,y,z,r,h/2,r),
  beam:(a,b,r)=>{inside(...a,r/2,r/2,r/2);inside(...b,r/2,r/2,r/2);},
  pipe:(a,b,r)=>{inside(...a,r,r,r);inside(...b,r,r,r);}};
}
test('repair-station shield is layered and stays within the authoritative hull',()=>{
 const p=find('story-6-1'),k=instrument(p);
 assert.ok(dressM20LastLine(p,k));assert.ok(k.parts.length>24);
 assert.ok(buildCollisions().some(q=>q.x===p.x&&q.z===p.z&&q.hx===p.w/2&&q.hz===p.d/2));
 assert.equal(dressM20LastLine(find('story-6-0'),k),false);
});
test('retention motors keep all 42 seconds of the canonical camera and companions clear',()=>{
 for(const id of ['story-7-0','story-7-1']){
  const p=find(id),k=instrument(p);
  assert.ok(fitM20Separator(p,k));assert.ok(k.parts.length>26);
  for(let t=0;t<=FAREWELL_DURATION;t+=.25){
   const {eye,look}=farewellCamera(t);
   for(const v of [eye,look,farewellPose(t,-1),farewellPose(t,1)])assert.ok(Math.abs(v[0]-p.x)>p.w/2+.5);
  }
 }
});
test('passive cable glands fit both original relay footprints and leave the lever intact',()=>{
 for(const [i,p] of QUIET_RELAYS.entries()){
  const c=quietRelayColliders()[i],a=new Assembly(),unit=new T.BoxGeometry(),m=new T.MeshStandardMaterial();
  dressQuietRelayHarness(T,a,p,{unit,dark:m,steel:m,copper:m});
  assert.ok(a.items.length>=13);
  for(const entry of a.items){
   entry.geometry.computeBoundingBox();const {min,max}=entry.geometry.boundingBox;
   assert.ok(min.x>=p.x-c.hx-.001&&max.x<=p.x+c.hx+.001);
   assert.ok(min.z>=p.z-c.hz-.001&&max.z<=p.z+c.hz+.001);
   assert.ok(min.y>=p.y-.001&&max.y<=p.y+c.height+.001);
   entry.geometry.dispose();
  }
  unit.dispose();m.dispose();
 }
});
