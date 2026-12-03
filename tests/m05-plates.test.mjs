import test from 'node:test';
import assert from 'node:assert/strict';
import {buildCollisions,DOORS} from '../dist/ligne9-layout.js';
import {M05_DIRECTION_PLATES,M05_EXIT_PLATES} from '../dist/m05-direction-plates.js';

test('Ligne 9 route plates do not overhang doorways and face their route approach',()=>{
 const walls=buildCollisions({open:DOORS.map(d=>d.id)}).filter(c=>c.kind==='wall');
 assert.equal(M05_DIRECTION_PLATES.length+M05_EXIT_PLATES.length,13);
 for(const p of [...M05_DIRECTION_PLATES,...M05_EXIT_PLATES]){
  const [x,z]=p.approach,ex=p.face[0]==='x',dir=+p.face[1]===2?1:-1;
  assert.ok((x-p.x)*Math.sin(p.yaw)+(z-p.z)*Math.cos(p.yaw)>2,p.id+' faces the player');
  const matched=walls.some(w=>{
    const f=ex?w.x+w.hx*dir:w.z+w.hz*dir,shift=dir*((ex?p.x:p.z)-f);
    const along=ex?p.z:p.x,cen=ex?w.z:w.x,size=ex?w.hz:w.hx;
    return shift>=.035&&shift<=.064&&Math.abs(along-cen)+(p.w+.020)/2<=size-.01&&p.y-p.h/2>=w.y&&p.y+p.h/2<=w.y+w.height;
  });
  assert.ok(matched,p.id+' has a clear framed footprint on an existing wall');
 }
});
