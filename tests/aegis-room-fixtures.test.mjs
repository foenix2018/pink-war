import {RESIDENT_ROOMS,RESIDENT_BUNKS,RESIDENT_FIXTURES} from '../dist/aegis-lylu-dorm-layout.js';
import {gunzipSync} from 'node:zlib';
import {parsePWM} from '../dist/blender-models.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {readFileSync} from 'node:fs';
import {AEGIS_ROOM_FIXTURES,createAegisRoomFixtures,retireAegisRoomFixtures} from '../dist/aegis-room-fixtures.js';
import {RESISTANCE_ROOMS} from '../dist/aegis-resistance-layout.js';
import {REFUGE_ROOMS} from '../dist/aegis-refuge-layout.js';
import {AEGIS_WINGS} from '../dist/hideout-aegis.js';
import {DISTRICT_PLACES,APARTMENT_WINGS} from '../dist/hideout-district-layout.js';
const layout=JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
test('original, extension and resistance rooms all have authored furnishings',()=>{
 const ids=AEGIS_ROOM_FIXTURES.map(d=>d.id);
 assert.equal(ids.length,26);assert.equal(new Set(ids).size,26);
 const physical=[...layout.rooms.map(r=>r.id),...AEGIS_WINGS.map(r=>'aegis-'+r.id),...REFUGE_ROOMS.map(r=>r.id),DISTRICT_PLACES[0].room,'fret','palier'];
 const furnished=[...ids,...RESISTANCE_ROOMS.filter(r=>r.props.length>0).map(r=>r.id),...RESIDENT_ROOMS.map(r=>r.id)];
 assert.ok(RESIDENT_BUNKS.length>0&&RESIDENT_FIXTURES.length>0);
 assert.deepEqual([...physical].sort(),furnished.sort());
 const reboot=readFileSync(new URL('../dist/hideout-art.js',import.meta.url),'utf8');
 assert.match(reboot,/createAegisRoomFixtures\(T,\{low,apartmentV3:true,clinicBlender:[^}]*\}\)/);
 assert.match(reboot,/refuge\.update\(t,player,complete\);roomProps\.update\(player\)/);
 assert.match(reboot,/roomProps\.dispose\(\)/);
});
test('lazy staged start and bounded visible budgets; nearby meshes only on the active deck',()=>{
 const props=createAegisRoomFixtures(T,{low:true});
 assert.equal(props.snapshot().built,0);
 props.update(null);assert.equal(props.snapshot().built,0);
 props.update({x:0,z:8.9,elevation:0});assert.ok(props.snapshot().built<=2);
 for(const d of AEGIS_ROOM_FIXTURES){
  for(let i=0;i<5;i++)props.update({x:d.x,z:d.z,elevation:d.y});
  const s=props.snapshot();
  assert.ok(s.visible.includes(d.id));assert.ok(s.batches<=14,JSON.stringify(s));assert.ok(s.triangles<9000,JSON.stringify(s));
  assert.ok(s.visible.every(id=>AEGIS_ROOM_FIXTURES.find(p=>p.id===id).y===d.y));
 }
 assert.equal(props.snapshot().built,26);
 for(const d of AEGIS_ROOM_FIXTURES){
  const area=props.root.getObjectByName('Objets / '+d.id);
  assert.ok(area.children.length>=1&&area.children.length<=2);
  assert.equal(area.position.y,d.y);
  for(const mesh of area.children){
   assert.equal(mesh.material.vertexColors,true);
   const attrs=mesh.geometry.attributes;
   assert.equal(attrs.position.count,attrs.color.count);
   assert.ok([...attrs.position.array].every(Number.isFinite));
   assert.ok(mesh.geometry.boundingSphere.radius>0);
  }
 }
 props.update(null);assert.deepEqual(props.snapshot().visible,[]);
 props.dispose();assert.equal(props.snapshot().built,0);
});
test('the apartment fixture centers are never in the four interior door openings',()=>{
 for(const a of APARTMENT_WINGS)for(const d of AEGIS_ROOM_FIXTURES.filter(d=>d.y===0)){
  assert.ok(Math.abs(a.x-d.x)>.95||Math.abs(a.z-d.z)>a.width/2+.24,{d,a});
 }
});

test('nightstand replacement retires only local old lamp faces and is idempotent',()=>{
 const b=gunzipSync(readFileSync(new URL('../dist/assets/hideout/planque.pwm.gz',import.meta.url)));
 const {primitives}=parsePWM(T,b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));
 const prior=Object.fromEntries(primitives.map(p=>[p.material,p.geometry.index.count]));
 assert.equal(retireAegisRoomFixtures(primitives),384);
 assert.equal(retireAegisRoomFixtures(primitives),0);
 const changed=primitives.filter(p=>p.geometry.index.count!==prior[p.material]).map(p=>p.material).sort();
 assert.deepEqual(changed,['Cuivre et outils','Métal brossé','Néon rose']);
 primitives.forEach(p=>p.geometry.dispose());
});
