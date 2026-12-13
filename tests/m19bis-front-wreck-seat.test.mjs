import test from 'node:test';
import assert from 'node:assert/strict';
import {WRECKS} from '../dist/m19bis-front-plan.js';
import {frontWreckSeat} from '../dist/m19bis-front-wreck-seat.js';
import {height,COLLISIONS} from '../dist/m19bis-layout.js';

test('wrecks lean into the verge; none of their four tire footprints hang above it',()=>{
 for(const w of WRECKS){
  const {baseline,du,dv,tires}=frontWreckSeat(w,height);
  const residual=tires.map(([u,v,y])=>baseline+du*u+dv*v-y);
  assert.ok(residual.every(y=>y<=-.05&&y>-.55));
  const box=COLLISIONS.find(c=>c.kind==='épave'&&c.x===w.x&&c.z===w.z);
  assert.ok(box.y<baseline&&Math.abs(box.y+box.height-baseline-1.36)<1e-8);
 }
});
