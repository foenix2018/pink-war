import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildCollisions,DOORS} from '../dist/m08-layout.js';
import {LOGISTICS_DOCK_BACK} from '../dist/m08-logistics-pass.js';
import {dockDoorLights,planDockDoors,renderDockDoors} from '../dist/m08-dock-doors.js';
import {JANUS_REFERENCE_EMITTERS} from '../dist/m08-reference-finish.js';

const obs=buildCollisions({open:DOORS.map(d=>d.id)});
const o=obs.find(p=>p.kind==='bay-dock');
const M=new Proxy({},{get:(_,p)=>p});

test('each of the seven closed shutters is registered to the existing platform and rear wall',()=>{
 const doors=planDockDoors(o);
 assert.equal(doors.length,7);
 assert.deepEqual(dockDoorLights(),doors.map(p=>p.fixture));
 for(const [i,p] of doors.entries()){
  assert(p.edge===o.z-o.hz&&p.face<LOGISTICS_DOCK_BACK.z1);
  assert(LOGISTICS_DOCK_BACK.z1-p.face<.07);
  assert(p.x-p.opening*.5>o.x-o.hx&&p.x+p.opening*.5<o.x+o.hx);
  assert(!i||p.x-doors[i-1].x>p.opening+.8);
  assert(p.fixture.aim[1]<p.fixture.y&&p.fixture.aim[2]>p.fixture.z);
 }
 assert.equal(obs.filter(o=>o.kind==='dock-back').length,1);
});
test('roof-mounted luminaires and reflected footprints share their coordinates; compact retains all hardware',()=>{
 for(const low of [false,true]){
  const parts=[],q=[];const s=renderDockDoors(o,M,{low,box(){},quad:(...v)=>q.push(v),piece:(...v)=>parts.push(v)});
  assert.deepEqual(s,{doors:7,slats:7*(low?11:18),fixtures:7,stops:14});
  for(const light of dockDoorLights()){
   assert(parts.some(([m,x,y,z])=>m==='warmOpal'&&x===light.x&&Math.abs(light.y-y)<.05&&light.z===z));
   assert(JANUS_REFERENCE_EMITTERS.some(e=>e.zone==='quai'&&e.x===light.x&&e.z===light.z&&e.y===light.y));
  }
  assert(q.every(([,p,u,v])=>p.every(Number.isFinite)&&u.every(Number.isFinite)&&v.every(Number.isFinite)));
  const buffers=parts.filter(([m,x,y])=>m==='dockSeal'&&y<o.height);
  assert.equal(buffers.length,14);
  assert(buffers.every(([,x,y,z,w,h,d])=>z+d/2<=o.z-o.hz+.005));
 }
 const art=readFileSync(new URL('../dist/m08-art.js',import.meta.url),'utf8');
 assert.match(art,/case 'bay-dock': stats\.dockDoors=renderDockDoors/);
});
