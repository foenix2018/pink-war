import test from 'node:test';
import assert from 'node:assert/strict';
import {renderReconstructionWorkshop,RECONSTRUCTION_IDS} from '../dist/m20-reconstruction-workshop.js';
import {STORY_PROPS,buildCollisions} from '../dist/m20-layout.js';

test('terrace workshop keeps the three original objects and collision footprints',()=>{
 const collisions=buildCollisions();
 for(const id of RECONSTRUCTION_IDS){
  const p=STORY_PROPS.find(p=>p.id===id);assert.ok(p&&p.sector===8);
  assert.ok(collisions.some(c=>c.x===p.x&&c.z===p.z&&c.hx===p.w/2&&c.hz===p.d/2&&c.height===p.h));
  let count=0;
  const check=(x,y,z,rx=0,ry=0,rz=0)=>{
   ++count;assert.ok(x-rx>=p.x-p.w/2&&x+rx<=p.x+p.w/2,`${id} x`);assert.ok(y-ry>=p.y-1e-8&&y+ry<=p.y+p.h,`${id} y`);
   assert.ok(z-rz>=p.z-p.d/2&&z+rz<=p.z+p.d/2,`${id} z`);
  };
  const toolkit={rounded:(x,y,z,w,h,d)=>check(x,y,z,w/2,h/2,d/2),cyl:(x,y,z,r,h)=>check(x,y,z,r,h/2,r),
    beam:(a,b,w)=>{for(const p of [a,b])check(...p,w/2,w/2,w/2);},pipe:(a,b,r)=>{for(const p of [a,b])check(...p,r,r,r);}};
  assert.equal(renderReconstructionWorkshop(p,{...toolkit,compact:false}),true);assert.ok(count>35);
 }
 assert.equal(renderReconstructionWorkshop(STORY_PROPS[0],{}),false);
});
