import test from 'node:test';
import assert from 'node:assert/strict';
import {buildCollisions,DOORS} from '../dist/m04-layout.js';
import {JANUS_PLATES} from '../dist/m04-sign-plates.js';

test('JANUS plates face the approach and the entire framed width sits on a solid wall',()=>{
 const walls=buildCollisions({open:DOORS.map(d=>d.id)}).filter(c=>c.kind==='wall');
 assert.equal(JANUS_PLATES.length,7);
 for(const p of JANUS_PLATES){
  const [x,z]=p.approach,nx=Math.sin(p.yaw),nz=Math.cos(p.yaw);
  assert.ok((x-p.x)*nx+(z-p.z)*nz>2,p.id+' faces the player');
  const ex=p.wall[0]==='x',dir=+p.wall[1]===2?1:-1;
  const half=(p.w+.018)/2,hh=(p.h+.018)/2;
  const ok=walls.some(w=>{
   const face=ex?w.x+w.hx*dir:w.z+w.hz*dir;
   const shift=dir*((ex?p.x:p.z)-face);
   const along=ex?p.z:p.x,cen=ex?w.z:w.x,size=ex?w.hz:w.hx;
   return shift>=.03&&shift<=.061&&Math.abs(along-cen)+half<=size-.01&&p.y-hh>=w.y&&p.y+hh<=w.y+w.height;
  });
  assert.ok(ok,p.id+' no visible overhang or opening behind its footprint');
 }
});
