import test from 'node:test';
import assert from 'node:assert/strict';
import {AREAS,DOORS,buildCollisions} from '../dist/m08-layout.js';
import {janusRoofBands} from '../dist/m08-joint-roofs.js';
import {CORE_HD_CROWN,CORE_HD_EMITTERS,planCoreWallCladding,renderCoreHallHD} from '../dist/m08-centre-hd.js';
import {JANUS_REFERENCE_EMITTERS} from '../dist/m08-reference-finish.js';

test('crown feed modules remain in the existing footprint and connect below a solid slab',()=>{
 const area=AREAS.find(a=>a.id==='centre'),core=buildCollisions().find(o=>o.kind==='core');
 for(const [x,z] of CORE_HD_CROWN.supports){
  assert.ok(Math.abs(x)+.275<core.hx&&Math.abs(z)+.275<core.hz);
  assert.ok(janusRoofBands(area).some(b=>core.z+z-.275>b.from&&core.z+z+.275<b.to));
 }
 assert.ok(CORE_HD_CROWN.bottom<14.81&&CORE_HD_CROWN.top<area.roof);
});
test('wall skins are limited to the solid north and east faces; task lights have matching emitters',()=>{
 const obstacles=buildCollisions(),walls=planCoreWallCladding(),capture=[];
 const M=new Proxy({},{get:(_,p)=>p});
 const r=renderCoreHallHD({M,obstacles,areas:AREAS,piece:(...a)=>capture.push(a),quad(){}});
 assert.equal(r.crownFeeds,4);assert.equal(r.overheadTrays,10);assert.ok(r.wallPanels>=20);
 assert.ok(walls.every(p=>!DOORS.some(d=>d.fixed===p.fixed&&d.axis===p.axis)));
 for(const p of walls)assert.ok(obstacles.some(o=>o.kind==='wall'&&(p.axis==='z'?o.z+o.hz===p.fixed&&p.a>=o.x-o.hx&&p.b<=o.x+o.hx:o.x-o.hx===p.fixed&&p.a>=o.z-o.hz&&p.b<=o.z+o.hz)));
 assert.equal(capture.filter(([m])=>m==='coreHDWarm').length,r.wallLamps);
 for(const s of CORE_HD_EMITTERS)assert.ok(JANUS_REFERENCE_EMITTERS.some(e=>e.zone==='centre'&&e.x===s.x&&e.z===s.z&&e.y===s.y));
});
