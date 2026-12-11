import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {parsePWM} from '../dist/blender-models.js';
import {chapterSpaces,createTraversal,buildCollisions} from '../dist/m20-layout.js';
import {planM20Gallery,planM20RelayCare,planM20PinkAnnex,planM20MemoryRooms,planM20LateAnnexes,gallerySpacePlan,galleryCollisions} from '../dist/m20-gallery-workrooms.js';

const spaces=chapterSpaces(),plans=planM20Gallery(spaces),colliders=buildCollisions(['s0-1','s1-1']);

test('the two technical rooms have distinct equipment within the original walls',()=>{
 assert.deepEqual(plans.map(p=>p.room.title),['CONTRÔLE / MAINTENANCE','POSTE TECHNIQUE']);
 assert.equal(gallerySpacePlan(spaces).furniture.length,spaces.furniture.length-plans.length-planM20RelayCare(spaces).length-planM20PinkAnnex(spaces).length-planM20MemoryRooms(spaces).length-planM20LateAnnexes(spaces).length);
 assert.deepEqual(colliders.filter(c=>c.kind==='gallery-furniture'),galleryCollisions(spaces).filter(c=>c.kind==='gallery-furniture'));
 for(const p of plans){
  assert.ok(!colliders.some(c=>c.id?.startsWith(p.replaces+'-part-')));
  for(const f of p.furniture){
   assert.ok(Math.abs(f.x-p.room.x)+f.w/2<=p.room.w/2-.12);
   assert.ok(Math.abs(f.z-p.room.z)+f.d/2<=p.room.d/2-.12);
  }
 }
});

test('all four authored models fit the rotated collision footprints and download budget',()=>{
 let triangles=0,bytes=0;
 for(const p of plans.flatMap(s=>s.furniture)){
  const packed=readFileSync(new URL('../dist/assets/m20/galerie-'+p.name+'.pwm.gz',import.meta.url));
  const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
  assert.ok(model.triangles>150&&model.triangles<=1800);
  bytes+=packed.byteLength;triangles+=model.triangles;
  for(const m of model.primitives){
   const v=m.geometry.attributes.position;
   for(let i=0;i<v.count;i++){
    assert.ok(Math.abs(v.getX(i))<=p.localW/2+.001,p.id);
    assert.ok(Math.abs(v.getZ(i))<=p.localD/2+.001,p.id);
    assert.ok(v.getY(i)>=-.001&&v.getY(i)<=p.h+.001,p.id);
   }
   m.geometry.dispose();
  }
 }
 assert.ok(bytes<45_000&&triangles<4000);
});

test('each finished room admits an unassisted round trip through the original door',()=>{
 for(const p of [...plans,...planM20RelayCare(spaces),...planM20PinkAnnex(spaces),...planM20MemoryRooms(spaces),...planM20LateAnnexes(spaces)]){
  const sx=Math.round(Math.sin(p.yaw)),cz=Math.round(Math.cos(p.yaw)),at=(u,n)=>({
   x:p.room.x+u*cz+n*sx,z:p.room.z-u*sx+n*cz,
  });
  const g=new ArenaGame([],()=>.5,{...createTraversal(),navigation:null});
  g.mode='campaign';g.nextWave=Infinity;g.obstacles=colliders;
  const start=at(0,p.depth/2+.62);
  Object.assign(g.player,{...start,elevation:12,grounded:true,verticalSpeed:0});
  const serviceEdge=p.pink?-.04:p.memory?-.55:p.late==='separation'?.47:p.late?-.74:-1.1;
  for(const q of [at(0,p.depth*.15),at(0,serviceEdge),at(-1.63,serviceEdge),at(1.57,serviceEdge),at(0,.65),start]){
   for(let i=0;i<360;i++){
    const dx=q.x-g.player.x,dz=q.z-g.player.z,dist=Math.hypot(dx,dz);
    if(dist<.20)break;
    const yaw=Math.atan2(-dx,-dz);
    g.step(1/60,{x:0,z:-Math.min(1,dist*2.7),yaw,moveYaw:yaw});
    assert.ok(g.player.grounded&&Math.abs(g.player.elevation-12)<.03);
   }
   assert.ok(Math.hypot(q.x-g.player.x,q.z-g.player.z)<.20,p.room.id+' '+q.x+','+q.z);
  }
 }
});

test('care and inventory are separate rooms with no extra interactable consoles',()=>{
 const care=planM20RelayCare(spaces);
 assert.deepEqual(care.map(p=>p.room.title),['SOINS / TRIAGE','ASSISTANCE / MATÉRIEL']);
 assert.deepEqual(care.map(p=>p.furniture.map(f=>f.name)),[['brancard','monitor'],['stock','preparation']]);
 let tri=0,bytes=0;
 for(const room of care){
  assert.ok(!colliders.some(c=>c.id?.startsWith(room.replaces+'-part-')));
  for(const p of room.furniture){
   assert.ok(Math.abs(p.x-room.room.x)+p.w/2<=room.room.w/2-.12);
   assert.ok(Math.abs(p.z-room.room.z)+p.d/2<=room.room.d/2-.12);
   assert.ok(colliders.some(c=>c.id===p.id&&c.kind==='relay-care-furniture'));
   const packed=readFileSync(new URL('../dist/assets/m20/relais-'+p.name+'.pwm.gz',import.meta.url));
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   tri+=model.triangles;bytes+=packed.byteLength;
   for(const m of model.primitives){
    const v=m.geometry.attributes.position;
    for(let i=0;i<v.count;i++){
     assert.ok(Math.abs(v.getX(i))<=p.localW/2+.001,p.id);
     assert.ok(Math.abs(v.getZ(i))<=p.localD/2+.001,p.id);
     assert.ok(v.getY(i)>=-.001&&v.getY(i)<=p.h+.001,p.id);
    }
    m.geometry.dispose();
   }
  }
 }
 assert.ok(bytes<56_000&&tri<4200);
});

test('PINK annex models fit within their footprint and conserve a compact asset budget',()=>{
 const rooms=planM20PinkAnnex(spaces);
 assert.deepEqual(rooms.map(p=>p.room.title),['CONTRÔLE / MAINTENANCE','POSTE TECHNIQUE']);
 assert.deepEqual(rooms.map(p=>p.furniture.map(f=>f.name)),[['double-console','refuge-chaise','telemetrie'],['coupleurs','conditionnement']]);
 let tri=0,bytes=0;
 for(const room of rooms){
  assert.ok(!colliders.some(c=>c.id?.startsWith(room.replaces+'-part-')));
  for(const p of room.furniture){
   assert.ok(Math.abs(p.x-room.room.x)+p.w/2<=room.room.w/2-.12);
   assert.ok(Math.abs(p.z-room.room.z)+p.d/2<=room.room.d/2-.12);
   assert.ok(colliders.some(c=>c.id===p.id&&c.kind==='pink-annex-furniture'));
   const packed=readFileSync(new URL('../dist/assets/m20/'+(p.name==='refuge-chaise'?'':'pink-')+p.name+'.pwm.gz',import.meta.url));
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   assert.ok(packed.byteLength<42_000&&model.triangles<4200,p.id);
   tri+=model.triangles;bytes+=packed.byteLength;
   for(const m of model.primitives){
    const v=m.geometry.attributes.position;
    for(let i=0;i<v.count;i++){
     assert.ok(Math.abs(v.getX(i))<=p.localW/2+.001,p.id);
     assert.ok(Math.abs(v.getZ(i))<=p.localD/2+.001,p.id);
     assert.ok(v.getY(i)>=-.001&&v.getY(i)<=p.h+.001,p.id);
    }
    m.geometry.dispose();
   }
  }
 }
 assert.ok(bytes<67_000&&tri<4800);
});

test('capsule service links stay overhead and on the existing plinth footprint',async()=>{
 const L=await import('../dist/m20-layout.js');
 const {pinkCradleServicePlan,renderPinkCradleService}=await import('../dist/m20-pink-cradle-service.js');
 const roof=L.ROOMS.find(r=>r.id==='sector-3');
 const p=pinkCradleServicePlan(L.STORY_PROPS,roof);
 assert.deepEqual(p.map(x=>x.tint),['pinkPanel','bluePanel']);
 assert.equal(p.length,2);
 renderPinkCradleService(L.STORY_PROPS,roof,{
  beam(a,b){assert.ok(p.some(f=>a[1]>f.y+3.8&&b[1]<=f.underside&&Math.abs(a[0]-f.x)<f.w/2&&Math.abs(a[2]-f.z)<f.d/2));},
  box(x,y,z,w,h,d){assert.ok(p.some(f=>Math.abs(x-f.x)+w/2<=f.w/2&&Math.abs(z-f.z)+d/2<=f.d/2&&y+h/2<=f.underside+.01&&(y>f.y+3.8||y-h/2>=f.y&&y+h/2<f.y+.065)));},
 });
});

test('memory rooms separate long-term storage from seated index access',()=>{
 const rooms=planM20MemoryRooms(spaces),seen=new Set();let byteSize=0,triangles=0;
 assert.deepEqual(rooms.map(p=>p.room.title),['CONSERVATION','INDEX / CONSULTATION']);
 assert.deepEqual(rooms.map(p=>p.furniture.map(f=>f.name)),[['rayonnage','rayonnage','conditionnement'],['consultation','refuge-chaise','index']]);
 for(const room of rooms){
  assert.ok(!colliders.some(c=>c.id?.startsWith(room.replaces+'-part-')));
  assert.equal(new Set(room.furniture.map(p=>p.id)).size,3);
  for(const p of room.furniture){
   assert.ok(Math.abs(p.x-room.room.x)+p.w/2<=room.room.w/2-.12);
   assert.ok(Math.abs(p.z-room.room.z)+p.d/2<=room.room.d/2-.12);
   assert.ok(colliders.some(c=>c.id===p.id&&c.kind==='memory-room-furniture'));
   const packed=readFileSync(new URL('../dist/assets/m20/'+(p.name==='refuge-chaise'?'':'memoires-')+p.name+'.pwm.gz',import.meta.url));
   if(!seen.has(p.name)){byteSize+=packed.byteLength;seen.add(p.name);}
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   triangles+=model.triangles;
   for(const m of model.primitives){
    const v=m.geometry.attributes.position;
    for(let i=0;i<v.count;i++){
     assert.ok(Math.abs(v.getX(i))<=p.localW/2+.001,p.id);
     assert.ok(Math.abs(v.getZ(i))<=p.localD/2+.001,p.id);
     assert.ok(v.getY(i)>=-.001&&v.getY(i)<=p.h+.001,p.id);
    }
    m.geometry.dispose();
   }
  }
 }
 assert.ok(byteSize<42_000&&triangles<4800);
});
test('connector finish preserves headroom and the existing passage',async()=>{
 const L=await import('../dist/m20-layout.js');
 const {renderM20MemoryGalleryFinish}=await import('../dist/m20-memory-gallery-finish.js');
 const b=L.BRIDGES.find(p=>p.id==='link-3'),r=L.ROOMS.find(p=>p.id==='sector-4');let lamps=0;
 renderM20MemoryGalleryFinish(L.BRIDGES,L.ROOMS,{
  box(x,y,z,w,h,d){
   assert.ok(x-w/2>=b.x-b.w/2&&x+w/2<=b.x+b.w/2);
   assert.ok(Math.abs(z-b.z)+d/2<=b.d/2);
   assert.ok(y-h/2>=b.height+3.7||(y+h/2<=b.height+.09&&y-h/2>=b.height));
  },
  beam(a,b){assert.ok(a[1]>r.height+6&&b[1]<=r.height+r.h);},
  light(){lamps++;},
 });
 assert.equal(lamps,8);
});

test('watch, line and separation annex models fit their footprints without generic desks',()=>{
 const plans=planM20LateAnnexes(spaces);
 assert.deepEqual(plans.map(p=>[p.late,p.furniture.length]),[['watch',3],['watch',2],['line',2],['separation',3]]);
 for(const room of plans){
  assert.ok(!colliders.some(c=>c.id?.startsWith(room.replaces+'-part-')));
  for(const p of room.furniture){
   assert.ok(Math.abs(p.x-room.room.x)+p.w/2<=room.room.w/2-.12);
   assert.ok(Math.abs(p.z-room.room.z)+p.d/2<=room.room.d/2-.12);
   assert.ok(colliders.some(c=>c.id===p.id&&c.kind===room.late+'-annex-furniture'));
   const packed=readFileSync(new URL('../dist/assets/m20/'+p.name+'.pwm.gz',import.meta.url));
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   assert.ok(packed.length<42000&&model.triangles<4200);
   for(const m of model.primitives){
    const v=m.geometry.attributes.position;
    for(let i=0;i<v.count;i++){
     assert.ok(Math.abs(v.getX(i))<=p.localW/2+.001,p.id);
     assert.ok(Math.abs(v.getZ(i))<=p.localD/2+.001,p.id);
     assert.ok(v.getY(i)>=-.001&&v.getY(i)<=p.h+.001,p.id);
    }
    m.geometry.dispose();
   }
  }
 }
});
test('memorial crossbar, Line trusses and quiet separator fittings retain their supports and headroom',async()=>{
 const L=await import('../dist/m20-layout.js');
 const S=await import('../dist/m20-late-sector-finishes.js');
 const {M20_MEMORIAL_PLATE:plate}=await import('../dist/m20-signage.js');
 const mem=L.STORY_PROPS.find(p=>p.kind==='memorial');
 assert.ok(plate.z>.40&&plate.y>2.6);
 S.renderWatchMemorial(L.STORY_PROPS,L.ROOMS,{box(x,y,z,w,h,d){
  assert.ok(Math.abs(x-mem.x)+w/2<=mem.w/2+.001&&Math.abs(z-mem.z)+d/2<=mem.d/2+.001);
  if(y-h/2<mem.y+3.3)assert.ok(y+h/2<=mem.y+2.55||Math.abs(x-mem.x)-w/2>1.25||(Math.abs(y-mem.y-plate.y)<.001&&z+d/2<mem.z+plate.z));
 },beam(a,b){assert.ok(a[1]>mem.y+5&&b[1]>mem.y+5);},light(){}});
 const spans=S.lineSpans(L.SKYLINE_TOWERS);
 assert.equal(spans.length,2);
 for(const q of spans)assert.ok(q.a.h>10&&q.b.h>10&&q.x0-q.a.x<q.a.w0/2&&q.b.x-q.x1<q.b.w0/2);
 let lamps=0;
 S.renderLineHall(L.SKYLINE_TOWERS,{box(x,y,z,w,h,d){
  assert.ok(spans.some(q=>y-h/2>q.base+7.8&&Math.abs(z-q.z)+d/2<=.78));
 },beam(a,b){assert.ok(spans.some(q=>[a,b].every(v=>v[1]>q.base+7.8&&Math.abs(v[2]-q.z)<=.54)));},light(){lamps++;}});
 assert.equal(lamps,4);
 const service=S.separationServicePlan(L.STORY_PROPS,L.ROOMS);
 assert.equal(service.length,2);
 S.renderSeparationService(L.STORY_PROPS,L.ROOMS,{box(x,y,z,w,h,d,m){
  assert.ok(['steel','dark'].includes(m));assert.ok(service.some(q=>Math.abs(x-q.p.x)+w/2<=q.p.w/2&&Math.abs(z-q.p.z)+d/2<=q.p.d/2&&(y>q.bottom||y+h/2<q.p.y+.075)));
 },beam(a,b,w,m){assert.ok(['steel','cable'].includes(m)&&service.some(q=>a[1]>q.bottom&&b[1]<=q.roof));}});
});
