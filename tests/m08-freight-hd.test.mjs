import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {parsePWM} from '../dist/blender-models.js';
import {JANUS_REFERENCE_EMITTERS,renderJanusReferenceDetails} from '../dist/m08-reference-finish.js';
import {janusContactProfiles} from '../dist/m08-night-lighting.js';
import {buildCollisions,DOORS} from '../dist/m08-layout.js';
const get=name=>readFileSync(new URL('../dist/'+name,import.meta.url));
const model=profile=>get('assets/m08/models/semi_truck_janus_'+profile+'.pwm');
test('the two Blender detail profiles fit the original truck envelope and share material roles',()=>{
 const asset=s=>{const b=model(s);assert(b.length<635000);return parsePWM(T,b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));};
 const full=asset('hd'),low=asset('compact');
 assert(low.triangles<full.triangles*.75&&full.triangles<=22500);
 for(const a of [full,low]){
  const materials=a.primitives.map(p=>p.material);
  assert(materials.includes('glass')&&!materials.includes('ledPink'));
  assert(materials.includes('truckMirror')&&materials.includes('truckRim')&&materials.includes('truckRed'));
  assert(a.min[0]>=-1.6&&a.max[0]<=1.6&&a.min[1]>=-.001&&a.max[1]<4.2&&a.min[2]>=-9&&a.max[2]<9.04);
  const tires=a.primitives.find(p=>p.material==='truckRubber').geometry.attributes.position;
  for(const z of [-7.8,-4.83,5.47,6.74,8.01]){
   for(const s of [-1,1])assert(Array.from({length:tires.count},(_,i)=>i).some(i=>tires.getX(i)*s>.72&&tires.getY(i)<.008&&Math.abs(tires.getZ(i)-z)<.14),String(z));
  }
  for(const p of a.primitives)p.geometry.dispose();
 }
});
test('quay gets two truck lamps per vehicle with correctly located exterior reflections, not fake side neon',()=>{
 const obstacles=buildCollisions({open:DOORS.map(d=>d.id)}),trucks=obstacles.filter(o=>o.kind==='truck');
 assert.equal(trucks.length,2);
 const contacts=janusContactProfiles(trucks).floor.filter(p=>p.kind==='wheel-contact');
 assert.equal(contacts.length,24);
 for(const o of trucks)for(const z of [-7.8,-4.83,5.47,6.74,8.01])
  assert.equal(contacts.filter(p=>Math.abs(p.x-o.x)<1.25&&Math.abs(p.z-o.z-z)<.001).length,z===-4.83?4:2);
 const M=new Proxy({},{get:(_,p)=>p}),parts=[];
 const render=renderJanusReferenceDetails(T,M,trucks,{box(){},piece:(...a)=>parts.push(a),cylinder(){throw Error('duplicated wheel')},low:false});
 for(const o of trucks){
  const lamps=render.sources.filter(p=>Math.abs(p.x-o.x)<1.2&&Math.abs(p.z-(o.z-8.90))<.001);
  assert.equal(lamps.length,2);
  assert(lamps.every(s=>s.aim[2]<s.z));
  assert(!parts.some(([,x,y,z])=>Math.abs(x-o.x)<o.hx+.05&&y<4.2&&Math.abs(z-o.z)<o.hz+.09));
 }
 assert.equal(JANUS_REFERENCE_EMITTERS.filter(e=>e.zone==='quai'&&e.color===0xff46b1).length,0);
 const src=get('m08-art.js').toString('utf8');
 assert.match(src,/truck: low\?'semi_truck_janus_compact':'semi_truck_janus_hd'/);
});
