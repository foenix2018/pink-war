import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {chapterSpaces,walkSurfaces,buildCollisions} from '../dist/m13-layout.js';
import {splitBioSides267,sideRoomLight267,isBioSide267} from '../dist/m13-salles-laterales-v267.js';
const plan=chapterSpaces(),{rooms,walls,doors,remainder}=splitBioSides267(plan);
test('visual routing affects only two BIO-LAB side rooms, never their original fixtures',()=>{
 for(const [key,items] of Object.entries({rooms,walls,doors})){
  assert.equal(items.length+remainder[key].length,plan[key].length);
  assert.ok(items.every(isBioSide267));
  assert.ok(remainder[key].every(p=>!isBioSide267(p)));
 }
 assert.equal(rooms.length,2);assert.equal(walls.length,14);assert.equal(doors.length,2);
 assert.equal(remainder.furniture,plan.furniture);
});
test('existing 2.8m clear aperture has continuous walkable floor through both rooms',()=>{
 for(const d of doors){
  assert.equal(d.gap,2.8);assert.equal(d.h,2.7);assert.equal(d.axis,'z');
  for(const x of [d.x-.5,d.x,d.x+.5]){
   assert.ok(walkSurfaces(x,d.z).some(s=>s.height===d.y));
   assert.ok(!buildCollisions().some(c=>c.id?.startsWith(d.id.slice(0,-5))&&c.y<d.y+1.78&&Math.abs(c.x-x)<c.hx&&Math.abs(c.z-d.z)<c.hz));
  }
 }
});
test('light priority stops at the walls and below the ceiling',()=>{
 for(const r of rooms){
  const light={bio267:r};
  assert.ok(sideRoomLight267(light,r.x,r.y+1.7,r.z));
  assert.ok(!sideRoomLight267(light,r.x+r.w/2,r.y+1.7,r.z));
  assert.ok(!sideRoomLight267(light,r.x,r.y+4.4,r.z));
  assert.ok(!sideRoomLight267(light,r.x,r.y+1.7,r.z+r.d/2));
 }
});
test('shared Blender kit stays in both shell bounds and off the circulation volume',()=>{
 for(const q of ['compact','standard']){
  const zip=readFileSync(new URL('../dist/assets/m13/refit267/'+q+'.glb.gz',import.meta.url));
  assert.ok(zip.length<6000);
  const bytes=gunzipSync(zip), n=bytes.readUInt32LE(12);
  const g=JSON.parse(bytes.toString('utf8',20,20+n));
  const names=g.meshes.flatMap(m=>m.primitives).map(p=>g.materials[p.material].name).sort();
  assert.deepEqual(names,['Acier satine','Joint graphite','Opale','Placage gris']);
  for(const p of g.meshes.flatMap(m=>m.primitives)){
   const a=g.accessors[p.attributes.POSITION],v=g.bufferViews[a.bufferView];
   for(let i=0;i<a.count;i++){
    const j=n+28+(v.byteOffset||0)+(a.byteOffset||0)+i*(v.byteStride||12);
    const [x,y,z]=[0,4,8].map(o=>bytes.readFloatLE(j+o));
    assert.ok(Math.abs(x)<2.79&&Math.abs(z)<2.4&&y>=.0&&y<4.401,[x,y,z]);
    assert.ok(y>=2.37||Math.abs(z)>=2.25,[x,y,z]);
   }
  }
 }
});
