import test from 'node:test';
import assert from 'node:assert/strict';
import {DOORS,ROOMS} from '../dist/m10-layout.js';
import {HELIX_LOBBY_SUPPORT,helixFixedThresholds,helixRoomOverhead} from '../dist/m10-fixed-thresholds.js';
test('each HELIX threshold plaque is clear of moving leaves and fits its fixed support',()=>{
 for(const p of helixFixedThresholds(DOORS)){
  const s=p.support,d=DOORS.find(d=>d.id===p.id);
  assert.ok(p.y-p.h/2-.022>s.bottom&&p.y+p.h/2+.022<s.top,p.id);
  assert.ok(p.w+.07<s.span);
  assert.ok(p.y-p.h/2>=d.y+d.height,p.id+' above the leaf motion');
  const dx=p.approach[0]-p.x,dz=p.approach[1]-p.z;
  assert.ok((dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw))/Math.hypot(dx,dz)>.95);
  assert.ok(Math.abs((p.id==='evacuation'?p.x:p.z)-s.face)<.045);
 }
 const p=HELIX_LOBBY_SUPPORT,s=p.backing;
 assert.ok(p.y-p.h/2>s.y1&&p.y+p.h/2<s.y2&&p.w<s.span);
});
test('lab and archive hardware stays in its own existing ceiling volume',()=>{
 for(const r of ROOMS){
  const kit=helixRoomOverhead(r);
  assert.ok(kit.length>20);
  for(const {size:[w,h,d],at:[x,y,z]} of kit){
    assert.ok(x-w/2>=r.x1&&x+w/2<=r.x2&&z-d/2>=r.z1&&z+d/2<=r.z2,r.id);
    assert.ok(y-h/2>r.y+3.45&&y+h/2<=r.y+4.25,r.id);
  }
 }
});
