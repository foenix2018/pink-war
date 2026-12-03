import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {CULTURE_FITTINGS,CULTURE_TUBES,cultureTubeCollisions} from '../dist/m09-botanical-plan.js';
import {createM09BotanicalVaults,growBedPoint,botanicalRoofPoint,stripM09CultureBoxes} from '../dist/m09-botanical-vaults.js';
import {DATA,buildCollisions,INTERACTIONS} from '../dist/m09-layout.js';

test('curved equipment follows five authored footprints and the tall cultures retain actual collision',()=>{
 assert.equal(CULTURE_FITTINGS.length,5);
 assert.equal(CULTURE_TUBES.length,6);
 for(const o of CULTURE_FITTINGS){
  for(let i=0;i<32;i++){
   const [x,y,z]=growBedPoint(o,i*Math.PI/16,1.3);
   assert.ok(Math.abs(x-o.x)<o.hx&&Math.abs(z-o.z)<o.hz);assert.equal(y,o.y+1.3);
  }
 }
 for(const v of cultureTubeCollisions()){
  const b=CULTURE_FITTINGS.find(o=>Math.abs(v.x-o.x)<o.hx&&Math.abs(v.z-o.z)<o.hz);
  assert.ok(b&&v.y===b.y+b.height&&v.shape==='disc');
  assert.ok(buildCollisions().some(c=>c.kind===v.kind&&c.x===v.x&&c.z===v.z));
  const nearest=INTERACTIONS.find(i=>i.id==='research');
  assert.ok(Math.hypot(v.x-nearest.x,v.z-nearest.z)>nearest.radius);
 }
});
test('triangle filtering only removes explicitly identified furniture inside its authored envelope',()=>{
 const o=CULTURE_FITTINGS[0],near=new T.BoxGeometry(1,1,1).translate(o.x,o.y+.6,o.z);
 assert.equal(stripM09CultureBoxes(T,near,'deck'),0);
 assert.equal(stripM09CultureBoxes(T,near,'glass'),0);
 assert.equal(stripM09CultureBoxes(T,near,'ivory'),12);
 const elsewhere=new T.BoxGeometry(1,1,1).translate(o.x+9,o.y+.6,o.z);
 assert.equal(stripM09CultureBoxes(T,elsewhere,'ivory'),0);
});
test('ornamental suspended plantings are tied to the original dome profile and a bounded mobile draw budget',()=>{
 const r=DATA.platforms.find(p=>p.id==='research'),p=botanicalRoofPoint(r,.55,.72);
 assert.ok(p[1]>r.y+7&&p[1]<r.y+r.r*.65);
 const root=new T.Group(),m=createM09BotanicalVaults(T,root,{low:true}),s=m.stats();
 assert.equal(s.beds,5);assert.equal(s.canopies,8);assert.equal(s.bridgeArches,4);
 assert.ok(s.capsules>=30&&s.vines>100);
 assert.ok(s.batches<=42&&s.triangles<47000,JSON.stringify(s));
 m.dispose();assert.equal(root.children.length,0);
});
