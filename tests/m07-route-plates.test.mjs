import test from 'node:test';
import assert from 'node:assert/strict';
import {M07_CENTRE_PLATES,M07_LISIERE,M07_AEGIS_PLATES} from '../dist/m07-route-plates.js';

test('forest route plates mount on solid bands and do not overlap windows, thresholds or fence edges',()=>{
 for(const p of M07_CENTRE_PLATES){
  const b=p.backing;
  assert.ok(b.y>3.4&&b.y+b.h<4.56,p.id+' band is above entrance and below glazing');
  assert.ok(p.y-p.h/2>=b.y&&p.y+p.h/2<=b.y+b.h&&b.w>=p.w+.04,p.id+' frame fits backing');
  assert.ok(b.z-b.depth/2<=p.wallZ&&p.z-.056<=b.z+b.depth/2,p.id+' backing connects to wall and plate');
  assert.ok(p.approach[1]>p.z,p.id+' faces court approach');
 }
 for(const p of M07_AEGIS_PLATES)
   assert.ok(p.x-p.w/2-.05>=p.span[0]&&p.x+p.w/2+.05<=p.span[1]&&p.z>82&&p.face===1,p.id);
 const p=M07_LISIERE,dx=p.approach[0]-p.x,dz=p.approach[1]-p.z;
 assert.ok((dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw))/Math.hypot(dx,dz)>.95);
 assert.ok(p.postHalf+.08<p.width/2);
});
