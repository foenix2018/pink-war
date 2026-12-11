import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {parsePWM} from '../dist/blender-models.js';
import {gunzipSync} from '../dist/vendor/fflate.module.js';
import {spacePlan} from '../dist/m15-spaces.js';
import {planLateRooms} from '../dist/m15-m20-room-program.js';
import {ARCHIVE_READING,attachArchiveReading} from '../dist/m15-archive-reading.js';
const plans=planLateRooms(spacePlan(),15);
test('the archive reading room replacements fit their canonical collision bounds',async()=>{
 for(const [id,p] of Object.entries(ARCHIVE_READING)){
  const footprint=plans.find(f=>f.id===id);assert.ok(footprint,id);
  const a=gunzipSync(new Uint8Array(await readFile(p.asset)));
  const model=parsePWM(T,a.buffer.slice(a.byteOffset,a.byteOffset+a.byteLength));
  const swapped=Math.abs(Math.sin(p.yaw))>.5;
  for(const q of model.primitives){
   q.geometry.computeBoundingBox();const {min,max}=q.geometry.boundingBox;
   assert.ok(min.y>=-.002&&max.y<=footprint.h+.002,id+' vertical');
   assert.ok(Math.max(Math.abs(min.x),Math.abs(max.x))<=(swapped?footprint.d:footprint.w)/2+.002,id+' width');
   assert.ok(Math.max(Math.abs(min.z),Math.abs(max.z))<=(swapped?footprint.w:footprint.d)/2+.002,id+' depth');
   q.geometry.dispose();
  }
 }
});
test('a failed asset keeps only its own fallback and scene teardown is safe',async()=>{
 const root=new T.Group(),active=new Set();
 const room=attachArchiveReading(T,root,plans,([p])=>{
  active.add(p.id);return {dispose(){active.delete(p.id);}};
 },{fetchImpl:async url=>{
  if(url.pathname.endsWith('archives-index.pwm.gz'))return {ok:false};
  const b=Uint8Array.from(await readFile(url));return {ok:true,arrayBuffer:async()=>b.buffer};
 }});
 assert.deepEqual(await room.ready,plans.filter(p=>Object.hasOwn(ARCHIVE_READING,p.id)).map(p=>p.id!=='archives-suite-2-furn-1'));
 assert.deepEqual([...active],['archives-suite-2-furn-1']);
 assert.equal(room.stats()['archives-suite-2-furn-0'].mode,'blender');
 room.dispose();
 assert.equal(active.size,0);assert.equal(root.children.length,0);
});
test('the storage aisle remains wide enough to cross the doorway and reach both cases',async()=>{
 const {spaceCollisions}=await import('../dist/m15-spaces.js');
 const {moveInArena}=await import('../dist/game-logic.js');
 const L=await import('../dist/m15-layout.js');
 const cols=[...spaceCollisions(),...L.buildCollisions()],door=spacePlan().doors.find(p=>p.id==='archives-suite-1-door');
 const p={x:door.x+1.6,z:door.z,elevation:door.y,worldBounds:{min:-220,max:220}};
 for(let i=0;i<120;i++)moveInArena(p,-.105,0,.46,cols);
 assert.ok(p.x<-128,'reachable through left-room portal');
 const middle=p.x;
 for(let i=0;i<14;i++)moveInArena(p,0,-.08,.46,cols);
 assert.ok(p.z<door.z-.9);
 for(let i=0;i<28;i++)moveInArena(p,0,.08,.46,cols);
 assert.ok(p.z>door.z+.9);
 assert.equal(p.x,middle);
});
test('both sides of the canonical scan terminal lead into the chemistry work area',async()=>{
 const {m15WorldCollisions}=await import('../dist/m15-environment.js');
 const {moveInArena}=await import('../dist/game-logic.js');
 const cols=m15WorldCollisions(),door=spacePlan().doors.find(p=>p.id==='lab-suite-0-door');
 const walk=(p,dx,dz,n)=>{for(let i=0;i<n;i++)moveInArena(p,dx,dz,.46,cols);};
 assert.ok(cols.some(p=>p.id==='lab-scan-station'));
 for(const sign of [-1,1]){
  const p={x:door.x+1.6,z:door.z+sign*1.04,elevation:door.y,worldBounds:{min:-220,max:220}};
  walk(p,-.105,0,131);assert.ok(p.x<-129,p.x);
  const a={...p},b={...p};walk(a,0,-sign*.104,10);walk(b,0,sign*.066,10);
  assert.ok(Math.abs(a.z-door.z)<.03);assert.ok(Math.abs(b.z-p.z)>.54);
  walk(p,.105,0,131);assert.ok(p.x>door.x+1.4);
 }
});
test('the optics room door and all three paths into the observation aisle remain usable',async()=>{
 const {m15WorldCollisions}=await import('../dist/m15-environment.js');
 const {moveInArena}=await import('../dist/game-logic.js');
 const cols=m15WorldCollisions(),door=spacePlan().doors.find(p=>p.id==='lab-suite-1-door');
 assert.ok(door.gap>3.5);
 assert.ok(!cols.some(p=>p.id==='lab-prop--1-1'));
 for(const dz of [-.9,0,.9]){
  const p={x:door.x+1.6,z:door.z+dz,elevation:door.y,worldBounds:{min:-220,max:220}};
  for(let i=0;i<131;i++)moveInArena(p,-.105,0,.46,cols);
  assert.ok(p.x<-129,p.x);
  for(let i=0;i<131;i++)moveInArena(p,.105,0,.46,cols);
  assert.ok(p.x>door.x+1.45);
 }
});
test('the glazed prep enclosure is visible and the former cylinder no longer blocks the east annex',async()=>{
 const {m15WorldCollisions}=await import('../dist/m15-environment.js');
 const {moveInArena}=await import('../dist/game-logic.js');
 const cols=m15WorldCollisions(),door=spacePlan().doors.find(p=>p.id==='lab-suite-2-door');
 assert.ok(!cols.some(p=>p.id==='lab-prop-1--1'));
 for(const dz of [-.9,0,.9]){
  const p={x:door.x-1.6,z:door.z+dz,elevation:door.y,worldBounds:{min:-220,max:220}};
  for(let i=0;i<131;i++)moveInArena(p,.105,0,.46,cols);
  assert.ok(p.x>-91,p.x);
  for(let i=0;i<131;i++)moveInArena(p,-.105,0,.46,cols);
  assert.ok(p.x<door.x-1.45);
 }
 const root=new T.Group();
 const a=attachArchiveReading(T,root,plans.filter(p=>p.id.startsWith('lab-suite-2-')),()=>({dispose(){}}),{fetchImpl:async url=>{
  const b=Uint8Array.from(await readFile(url));return {ok:true,arrayBuffer:async()=>b.buffer};
 }});
 assert.deepEqual(await a.ready,[true,true]);
 const panes=[];root.traverse(o=>{if(o.isMesh&&o.material.isMeshPhysicalMaterial)panes.push(o.material);});
 assert.equal(panes.length,2);
 for(const m of panes){assert.equal(m.transparent,true);assert.equal(m.depthWrite,false);assert.ok(m.opacity<.35);}
 a.dispose();
});
test('the observation window opens the sightline without creating a passage through glass',async()=>{
 const {m15WorldCollisions}=await import('../dist/m15-environment.js');
 const {moveInArena}=await import('../dist/game-logic.js');
 const {OBSERVATION_WALL,observationWindow}=await import('../dist/m15-observation-window.js');
 const plan=spacePlan(),wall=plan.walls.find(p=>p.id===OBSERVATION_WALL),bay=observationWindow(wall);
 assert.ok(bay.paneWidths.every(p=>Number.isFinite(p.x)&&p.w>1.6));
 assert.ok(Math.abs(bay.bands[2].y+bay.bands[2].h/2-bay.bottom)<.001);
 assert.ok(Math.abs(bay.bands[3].y-bay.bands[3].h/2-bay.top)<.001);
 const cols=m15WorldCollisions(),door=plan.doors.find(p=>p.id==='lab-suite-3-door');
 assert.ok(cols.some(p=>p.id===OBSERVATION_WALL));
 assert.ok(!cols.some(p=>p.id==='lab-prop-1-1'));
 const bounds={min:-220,max:220};
 const p={x:bay.x,z:bay.z+1.4,elevation:wall.y,worldBounds:bounds};
 for(let i=0;i<30;i++)moveInArena(p,0,-.11,.46,cols);
 assert.ok(p.z>bay.z+.55&&p.z<bay.z+.65,p.z);
 const route={x:door.x-1.6,z:door.z,elevation:door.y,worldBounds:bounds};
 for(let i=0;i<131;i++)moveInArena(route,.105,0,.46,cols);
 assert.ok(route.x>-91,route.x);
 for(let i=0;i<131;i++)moveInArena(route,-.105,0,.46,cols);
 assert.ok(route.x<door.x-1.45);
});
test('register and transfer rooms are reachable on both sides of their existing mission terminals',async()=>{
 const L=await import('../dist/m15-layout.js'),{m15WorldCollisions}=await import('../dist/m15-environment.js');
 const {moveInArena}=await import('../dist/game-logic.js');
 const cols=m15WorldCollisions(),bounds={min:-220,max:220};
 for(const [suffix,sign,objective,old] of [[0,1,'archive-copy','archives-prop--1--1'],[3,-1,'archive-decode','archives-prop-1-1']]){
  const d=spacePlan().doors.find(p=>p.id==='archives-suite-'+suffix+'-door');
  const i=L.INTERACTIONS.find(p=>p.id===objective);
  assert.ok(i&&cols.some(p=>p.id===objective+'-station'));
  assert.ok(!cols.some(p=>p.id===old));
  for(const dz of [-1.04,1.04]){
   const p={x:d.x+sign*1.6,z:d.z+dz,elevation:d.y,worldBounds:bounds};
   for(let j=0;j<131;j++)moveInArena(p,-sign*.105,0,.46,cols);
   assert.ok((d.x-p.x)*sign>11,p.x);
   for(let j=0;j<131;j++)moveInArena(p,sign*.105,0,.46,cols);
   assert.ok((p.x-d.x)*sign>1.45);
  }
 }
});
test('the four paired racks load once per type and their aisles remain open',async()=>{
 const selected=plans.filter(p=>/^data-suite-[01]-furn-/.test(p.id));
 const {m15WorldCollisions}=await import('../dist/m15-environment.js');
 const {moveInArena}=await import('../dist/game-logic.js');
 const cols=m15WorldCollisions(),room=new T.Group(),downloads=[];
 const a=attachArchiveReading(T,room,selected,()=>({dispose(){}}),{fetchImpl:async url=>{
  downloads.push(url.href);
  const b=Uint8Array.from(await readFile(url));return {ok:true,arrayBuffer:async()=>b.buffer};
 }});
 assert.deepEqual(await a.ready,[true,true,true,true]);
 assert.equal(downloads.length,2);
 for(const p of Object.values(a.stats()))assert.ok(p.triangles<=4200&&p.bytes<=42000);
 a.dispose();
 for(let i=0;i<2;i++){
  const d=spacePlan().doors.find(p=>p.id==='data-suite-'+i+'-door');
  const p={x:d.x+1.6,z:d.z,elevation:d.y,worldBounds:{min:-220,max:220}};
  assert.ok(!cols.some(p=>p.id===(i?'data-prop--1-1':'data-prop--1--1')));
  for(let j=0;j<115;j++)moveInArena(p,-.105,0,.46,cols);
  assert.ok(p.x<42,p.x);
  for(let j=0;j<115;j++)moveInArena(p,.105,0,.46,cols);
  assert.ok(p.x>d.x+1.45);
 }
});
test('the storage upload terminal is preserved and the data-wing access routes are clear',async()=>{
 const L=await import('../dist/m15-layout.js'),{m15WorldCollisions}=await import('../dist/m15-environment.js');
 const {moveInArena}=await import('../dist/game-logic.js');
 const cols=m15WorldCollisions(),bounds={min:-220,max:220};
 assert.ok(L.INTERACTIONS.some(p=>p.id==='upload'&&p.station));
 assert.ok(cols.some(p=>p.id==='upload-station'));
 for(const [suffix,offsets,legacy] of [[2,[-1.04,1.04],'data-prop-1--1'],[3,[-.8,0,.8],'data-prop-1-1']]){
  const d=spacePlan().doors.find(p=>p.id==='data-suite-'+suffix+'-door');
  assert.ok(!cols.some(p=>p.id===legacy));
  for(const dz of offsets){
   const p={x:d.x-1.6,z:d.z+dz,elevation:d.y,worldBounds:bounds};
   for(let j=0;j<122;j++)moveInArena(p,.105,0,.46,cols);
   assert.ok(p.x>78.7,p.x);
   for(let j=0;j<122;j++)moveInArena(p,-.105,0,.46,cols);
   assert.ok(p.x<d.x-1.45);
  }
 }
});
test('thermal and secondary circuit rooms keep their door and through-aisle clear',async()=>{
 const {m15WorldCollisions}=await import('../dist/m15-environment.js');
 const {moveInArena}=await import('../dist/game-logic.js');
 const cols=m15WorldCollisions(),bounds={min:-220,max:220};
 for(const [suffix,legacy] of [[0,'destruct-prop--1--1'],[1,'destruct-prop--1-1']]){
  const d=spacePlan().doors.find(p=>p.id==='destruct-suite-'+suffix+'-door');
  assert.ok(!cols.some(p=>p.id===legacy));
  for(const dz of [-.8,0,.8]){
   const p={x:d.x+1.6,z:d.z+dz,elevation:d.y,worldBounds:bounds};
   for(let j=0;j<93;j++)moveInArena(p,-.105,0,.46,cols);
   assert.ok(p.x<109.1,p.x);
   for(let j=0;j<93;j++)moveInArena(p,.105,0,.46,cols);
   assert.ok(p.x>d.x+1.45);
  }
 }
});
test('the isolation and maintenance rooms remain traversable without crossing a cabinet',async()=>{
 const {m15WorldCollisions}=await import('../dist/m15-environment.js');
 const {moveInArena}=await import('../dist/game-logic.js');
 const cols=m15WorldCollisions(),bounds={min:-220,max:220};
 for(const [suffix,legacy] of [[2,'destruct-prop-1--1'],[3,'destruct-prop-1-1']]){
  const d=spacePlan().doors.find(p=>p.id==='destruct-suite-'+suffix+'-door');
  assert.ok(!cols.some(p=>p.id===legacy));
  for(const dz of [-.8,0,.8]){
   const p={x:d.x-1.6,z:d.z+dz,elevation:d.y,worldBounds:bounds};
   for(let j=0;j<93;j++)moveInArena(p,.105,0,.46,cols);
   assert.ok(p.x>140.9,p.x);
   for(let j=0;j<93;j++)moveInArena(p,-.105,0,.46,cols);
   assert.ok(p.x<d.x-1.45);
  }
 }
});
test('the stasis annex furniture leaves the original capsules and doorways intact',async()=>{
 const L=await import('../dist/m15-layout.js'),{m15WorldCollisions}=await import('../dist/m15-environment.js');
 const {moveInArena}=await import('../dist/game-logic.js');
 const cols=m15WorldCollisions(),bounds={min:-220,max:220};
 assert.equal(L.PODS.length,4);
 for(const [suffix,sign] of [[0,1],[1,-1]]){
  const d=spacePlan().doors.find(p=>p.id==='pods-suite-'+suffix+'-door');
  for(const dz of [-.8,0,.8]){
   const p={x:d.x+sign*1.6,z:d.z+dz,elevation:d.y,worldBounds:bounds};
   for(let j=0;j<125;j++)moveInArena(p,-sign*.105,0,.46,cols);
   assert.ok((d.x-p.x)*sign>11,p.x);
   for(let j=0;j<125;j++)moveInArena(p,sign*.105,0,.46,cols);
   assert.ok((p.x-d.x)*sign>1.45);
  }
 }
});
test('the eight alpine huts retain usable doors and physically solid window openings',async()=>{
 const {isAlpinePost,isAlpineWindow,alpinePostWindow}=await import('../dist/m15-alpine-posts.js');
 const {m15WorldCollisions}=await import('../dist/m15-environment.js');
 const {moveInArena}=await import('../dist/game-logic.js');
 const {C01_WINGS}=await import('../dist/m15-facade-c01.js');
 const plan=spacePlan(),cols=m15WorldCollisions(),bounds={min:-220,max:220};
 assert.equal(plan.shelters.filter(isAlpinePost).length,8);
 for(const p of plan.shelters.filter(p=>p.room==='access'))for(const wing of C01_WINGS){
  assert.ok(Math.abs(p.x-wing.x)>p.w/2+.24+wing.hx||Math.abs(p.z-wing.z)>p.d/2+.24+wing.hz+.24,'C01 overlaps '+p.id);
 }
 for(const d of plan.doors.filter(p=>isAlpinePost(p))){
  const p={x:d.x+d.side*1.15,z:d.z,elevation:d.y,worldBounds:bounds};
  for(let i=0;i<27;i++)moveInArena(p,-d.side*.095,0,.46,cols);
  assert.ok((d.x-p.x)*d.side>1,d.id);
  for(let i=0;i<27;i++)moveInArena(p,d.side*.095,0,.46,cols);
  assert.ok((p.x-d.x)*d.side>1,d.id);
 }
 for(const wall of plan.walls.filter(isAlpineWindow)){
  const w=alpinePostWindow(wall);
  assert.ok(w.w>2&&w.h>.8);
  assert.ok(cols.some(p=>p.id===wall.id));
 }
});
