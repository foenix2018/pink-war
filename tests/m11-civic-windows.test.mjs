import test from 'node:test';
import assert from 'node:assert/strict';
import {districtFacadeShell} from '../dist/m11-facades.js';
import {BUILDINGS,buildCollisions} from '../dist/m11-layout.js';
import {vesperDistrictSigns} from '../dist/m11-wayfinding.js';

test('civic panes sit in true recesses with a separate dark reveal and inhabited bays',()=>{
 const b=BUILDINGS[2],[x,z,,w,d]=b;
 const pieces=[];
 const k={box(){},rod(){},quad(a,b,c,d,mat){pieces.push({points:[a,b,c,d],mat});}};
 assert.ok(districtFacadeShell(k,b,'civic',true)>4);
 const depth=([px,,pz])=>Math.min(w/2-Math.abs(px-x),d/2-Math.abs(pz-z));
 for(const item of pieces.filter(({mat})=>mat==='civicglass'))
  assert.ok(item.points.every(p=>depth(p)>.33));
 assert.ok(pieces.filter(o=>o.mat==='civicglass').length>4);
 assert.ok(pieces.some(o=>o.mat==='civicWarm'&&o.points.every(p=>depth(p)>.60)));
 assert.ok(pieces.some(o=>o.mat==='civicReveal'&&o.points.every(p=>depth(p)>.60)));
 assert.ok(pieces.some(o=>['woodShutter','paint'].includes(o.mat)&&o.points.every(p=>depth(p)>.44)));
});

test('windows do not change the body of the building or the position of the rescue sign',()=>{
 const b=BUILDINGS[2],[x,z,y,w,d,h]=b;
 const obs=buildCollisions().find(o=>o.kind==='building'&&o.x===x&&o.z===z);
 assert.ok(obs);assert.deepEqual([obs.hx*2,obs.hz*2,obs.y,obs.height],[w,d,y,h]);
 const s=vesperDistrictSigns(BUILDINGS).find(p=>p.id==='civils');
 assert.ok(Math.abs(s.at[0]-x-w/2-.052)<1e-8);
 assert.ok(Math.abs(s.yaw-Math.PI/2)<1e-8);
});
