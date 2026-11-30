import test from 'node:test';
import assert from 'node:assert/strict';
import {dressServiceEquipment,dressServerRack} from '../dist/late-service-equipment.js';
import {dressMechanical} from '../dist/mechanical-props.js';

function record(){
 const calls=[];
 const numbers=(...a)=>assert.ok(a.every(Number.isFinite));
 return {calls,box(x,y,z,w,h,d,m){numbers(x,y,z,w,h,d);assert.ok(Math.min(w,h,d)>0);assert.equal(typeof m,'string');calls.push(['box',m]);},
 cyl(x,y,z,r,h,m){numbers(x,y,z,r,h);assert.ok(Math.min(r,h)>0);assert.equal(typeof m,'string');calls.push(['cyl',m]);},
 beam(a,b,r,m,g){numbers(...a,...b,r);assert.ok(r>0);assert.ok(Math.hypot(...a.map((v,i)=>v-b[i]))>0);assert.equal(typeof m,'string');calls.push(['beam',m]);}};
}
const dims={x:5,y:12,z:7,w:2.4,d:1.5,h:2.5};
for(const material of ['pump','cart','bench','desk','console','med','cabinet','electric','cargo','utility']){
 test('service equipment '+material+' remains an assembled object in both profiles',()=>{
  const counts=[];
  for(const compact of [false,true]){
   const r=record();assert.equal(dressServiceEquipment({...dims,material},{...r,compact}),true);
   assert.ok(r.calls.length>15);assert.ok(new Set(r.calls.map(x=>x[1])).size>=3);
   if(['pump','cart','bench','desk','console','med'].includes(material))assert.ok(r.calls.some(x=>x[0]==='beam'));
   counts.push(r.calls.length);
  }
  assert.ok(counts[1]<=counts[0]);
 });
}
test('unsupported kind stays untouched',()=>{const r=record();assert.equal(dressServiceEquipment({...dims,material:'wall'},r),false);assert.equal(r.calls.length,0);});
test('single rack uses fewer parts than a twin rack; compact reduces density',()=>{
 const single=record(),double=record(),compact=record();
 dressServerRack({...dims,w:1.3},single);dressServerRack({...dims,w:2.1},double);dressServerRack({...dims,w:2.1},{...compact,compact:true});
 assert.ok(single.calls.length<double.calls.length);assert.ok(compact.calls.length<double.calls.length);
});
for(const material of ['medbed','generator','transformer'])test('mechanical '+material+' has multiple subassemblies',()=>{
 const r=record();assert.ok(dressMechanical({...dims,material},r));assert.ok(r.calls.length>20);assert.ok(r.calls.some(x=>x[0]==='beam'||x[0]==='cyl'));
});
