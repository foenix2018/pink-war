import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {planTechnicalFloor,createTechnicalFloorKit,isTechnicalRoom} from '../dist/campaign-technical-floor.js';
import {overlapsJanus} from '../dist/m08-junctions.js';

test('JANUS plates are individually bounded, staggered, and deterministic',()=>{
 const r={id:'science',x1:-4,x2:11,z1:-12,z2:2};
 const a=planTechnicalFloor(r),b=planTechnicalFloor(r);
 assert.deepEqual(a,b);assert.ok(a.plates.length>=12);
 assert.ok(new Set(a.plates.filter(p=>p.x1>r.x1+.1).map(p=>p.x1)).size>=4);
 for(const [i,p] of a.plates.entries()){
  assert.ok(p.x1>r.x1&&p.x2<r.x2&&p.z1>r.z1&&p.z2<r.z2);
  assert.ok(!a.plates.slice(i+1).some(q=>overlapsJanus(p,q)));
 }
});
test('service ports never occupy retained water, grates or stair voids',()=>{
 const hole={x1:2,x2:7,z1:-2,z2:3};
 const p=planTechnicalFloor({id:'salle-pompes',x:0,z:0,w:18,d:21},{exclusions:[hole],approach:{axis:'x',side:1,centre:0,width:2.4}});
 for(const book of [p.plates,p.vents,p.bed,p.covers,p.leds])
  assert.ok(!book.some(r=>overlapsJanus(r,hole)));
 assert.ok(p.vents.length>0&&p.covers.length>0&&p.leds.length>0);
});
test('compact quality keeps the same plan and uses at most four draw calls without real lights',()=>{
 for(const low of [false,true]){
  const root=new T.Group(),kit=createTechnicalFloorKit(T,root,{low});
  const room=kit.add('poste-test',{x:0,z:0,w:8,d:6},{y:12,approach:{axis:'x',side:1,centre:0,width:2.4}});
  assert.equal(kit.stats().rooms.length,1);assert.ok(kit.stats().draws<=4);
  root.traverse(o=>{assert.ok(!o.isLight);if(o.isMesh){const a=o.geometry.attributes.position;
    for(let i=0;i<a.count;i++){assert.ok(Math.abs(a.getY(i)-12)<.013);assert.ok(o.geometry.attributes.normal.getY(i)>.99);}
  }});
  kit.dispose();assert.equal(root.children.length,0);assert.ok(room.geometry.length);
 }
});
test('technical inventory excludes residential, church and gardens surfaces',()=>{
 for(const [chapter,id] of [['17','eglise'],['08','parvis'],['09','core'],['12','bassin'],['planque','salon']])assert.equal(isTechnicalRoom(chapter,id),false);
 for(const [chapter,id] of [['08','archives'],['15','laboratoire-bleu'],['nox','hall'],['planque','atelier'],['18','separation']])assert.equal(isTechnicalRoom(chapter,id),true);
});
