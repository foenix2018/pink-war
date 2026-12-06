import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {parsePWM} from '../dist/blender-models.js';
import {APARTMENT_V3_DOORS,APARTMENT_V3_SUITE_DOORS,APARTMENT_V3_WALLS,GHJU_HEAD_WALL,GHJU_HEAD_WALL_FACE,APARTMENT_V3_FIXTURES,redistributeApartmentMesh} from '../dist/aegis-apartment-v3.js';
import {GHJU_BEDROOM_MOUNTS} from '../dist/aegis-apartment-detail.js';
import {createApartmentV3Art} from '../dist/aegis-apartment-v3-art.js';
import {moveInArena} from '../dist/game-logic.js';
import {createHideoutDoorState} from '../dist/hideout-doors.js';

test('Blender leftovers no longer fill the door openings, nor does V3 trim cross the bath jamb',()=>{
 const b=gunzipSync(readFileSync(new URL('../dist/assets/hideout/planque.pwm.gz',import.meta.url)));
 const p=parsePWM(T,b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));
 redistributeApartmentMesh(T,p.primitives);
 const materials=new Map(p.primitives.map(a=>[a.material,new T.MeshStandardMaterial({name:a.material,side:T.DoubleSide})]));
 const root=new T.Group();
 for(const a of p.primitives){const o=new T.Mesh(a.geometry,materials.get(a.material));o.name=a.material;root.add(o);}
 const suite=createApartmentV3Art(T,materials,{low:true});root.add(suite.root);root.updateMatrixWorld(true);
 // Sample the lower screen band from the report, as well as standing height,
 // both directions at each opening. Do not ignore static geometry by material.
 for(const d of [...APARTMENT_V3_DOORS,...APARTMENT_V3_SUITE_DOORS]){
  for(const z of [-.54,0,.54])for(const y of [.12,.56,1.10,1.70,2.38])for(const side of [-1,1]){
   const ray=new T.Raycaster(new T.Vector3(d.x-side*.23,y,d.z+z),new T.Vector3(side,0,0),0,.46);
   const hit=ray.intersectObject(root,true)[0];
   assert.ok(!hit,d.id+' at '+[d.x,y,d.z+z]+' / '+hit?.object.name);
  }
 }
 suite.dispose();for(const a of p.primitives)a.geometry.dispose();for(const m of materials.values())m.dispose();
});
test('Every real partition stops the player in both directions, including at the bath joint',()=>{
 const colliders=APARTMENT_V3_WALLS.map(({w,d,h,...c})=>({...c,hx:w/2,hz:d/2,height:h}));
 let checked=0;
 for(const b of colliders.filter(c=>c.y===0&&Math.max(c.hx,c.hz)>.20)){
  const axis=b.hx>b.hz?'z':'x';
  for(const side of [-1,1]){
   const p={x:b.x,z:b.z,elevation:.04,bodyHeight:1.75};
   p[axis]+=side*(.29+(axis==='z'?b.hz:b.hx)+.32);
   moveInArena(p,axis==='x'?-side*1.72:0,axis==='z'?-side*1.72:0,.29,[b]);
   assert.ok(side*(p[axis]-b[axis])>=.29,b.id);checked++;
  }
 }
 assert.ok(checked>=42);
});
test('The outfit door still blocks when closed, and clears both jamb leaves when fully opened',()=>{
 const d=APARTMENT_V3_DOORS.find(d=>d.id==='tenues');
 const door=createHideoutDoorState({doors:[d]});
 const p={x:d.x-.94,z:d.z,elevation:0,bodyHeight:1.8};moveInArena(p,1.88,0,.29,door.colliders);
 assert.ok(p.x<d.x);
 door.open(d.id);
 for(let i=0;i<35;i++)door.update(1/60,p,{moving:true});
 moveInArena(p,1.88,0,.29,door.colliders);
 assert.ok(p.x>d.x+.6);
});
test('GHJU bedroom legacy half-wall never crosses the open aisle',()=>{
 const b=gunzipSync(readFileSync(new URL('../dist/assets/hideout/planque.pwm.gz',import.meta.url)));
 const p=parsePWM(T,b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));
 const root=new T.Group();
 for(const a of p.primitives){const o=new T.Mesh(a.geometry,new T.MeshBasicMaterial({side:T.DoubleSide}));o.name=a.material;root.add(o);}
 root.updateMatrixWorld(true);
 const cast=(x,y)=>new T.Raycaster(new T.Vector3(x,y,-5.45),new T.Vector3(0,0,1),0,.9).intersectObject(root,true);
 assert.ok(cast(-6.60,1.9).some(h=>h.object.name==='Cloisons hautes'),'reproduce the floating legacy wall');
 redistributeApartmentMesh(T,p.primitives);
 for(const x of [-7.93,-6.60,-5.3])for(const y of [.17,1.15,1.7,2.4,3.10]){
  const hits=cast(x,y);
  assert.deepEqual(hits.map(h=>h.object.name),[],`legacy plate crossing room at ${x}/${y}`);
 }
 for(const x of [-7.95,-7,-5.22])for(const z of [-5.06,-5,-4.92]){
  const railHits=new T.Raycaster(new T.Vector3(x,.13,z),new T.Vector3(0,-1,0),0,.113).intersectObject(root,true);
  assert.ok(!railHits.some(h=>['Cadres anthracite','Acier patiné'].includes(h.object.name)),`legacy rail crossing parquet ${x}/${z}`);
 }
 for(const o of root.children){o.geometry.dispose();o.material.dispose();}
});

test('GHJU north wall joins both sides, the bed and its plaque share a wall reference',()=>{
 const bed=APARTMENT_V3_FIXTURES.find(f=>f.hero==='ghju'&&f.kind==='bed');
 const end=APARTMENT_V3_WALLS.find(w=>w.id.startsWith('suite-ghju-')&&w.x===-8.2&&w.z-w.d/2 < -11.2);
 const east=APARTMENT_V3_WALLS.find(w=>w.id.startsWith('mur-aile-')&&w.x===-4.55&&w.z-w.d/2 < -11.2);
 assert.ok(end&&east);
 assert.ok(GHJU_HEAD_WALL.x-GHJU_HEAD_WALL.w/2<end.x-end.w/2+.001);
 assert.ok(GHJU_HEAD_WALL.x+GHJU_HEAD_WALL.w/2>east.x+east.w/2-.001);
 assert.equal(GHJU_BEDROOM_MOUNTS.face,GHJU_HEAD_WALL_FACE);
 assert.equal(GHJU_BEDROOM_MOUNTS.center,bed.x);
 assert.ok(Math.abs((bed.z-bed.d/2)-GHJU_HEAD_WALL_FACE)<.001);
 const wall={...GHJU_HEAD_WALL,hx:GHJU_HEAD_WALL.w/2,hz:GHJU_HEAD_WALL.d/2,height:GHJU_HEAD_WALL.h};
 for(const x of [-7.90,-6.38,-4.95]){
  const p={x,z:-10.44,elevation:0,bodyHeight:1.75};
  moveInArena(p,0,-1.7,.29,[wall]);
  assert.ok(p.z>=GHJU_HEAD_WALL_FACE+.28);
 }
});
test('the salon clears its former railings and crossbars without moving the chairs or TV wall',()=>{
 const b=gunzipSync(readFileSync(new URL('../dist/assets/hideout/planque.pwm.gz',import.meta.url)));
 const p=parsePWM(T,b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));
 const root=new T.Group();
 for(const a of p.primitives){const o=new T.Mesh(a.geometry,new T.MeshBasicMaterial({side:T.DoubleSide}));o.name=a.material;root.add(o);}
 root.updateMatrixWorld(true);
 const cast=(x,y,z,dx,dz,max)=>new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(dx,0,dz),0,max)
   .intersectObject(root,true).map(h=>h.object.name);
 assert.ok(cast(-2.78,.93,-1.7,-1,0,.4).includes('Acier patiné'));
 assert.ok(cast(0,2.659,-4.65,0,-1,.7).includes('Néon rose'));
 redistributeApartmentMesh(T,p.primitives);
 for(const x of [-1,0,1]) for(const y of [2.623,2.659,2.718]){
  assert.deepEqual(cast(x,y,-4.65,0,-1,.63),[]);
  assert.deepEqual(cast(x,y,2.82,0,1,.76),[]);
 }
 for(const side of [-1,1])for(const z of [-4.6,-2.36,-1.7,1.35])for(const y of [.23,.93,2.8]){
  assert.ok(!cast(side*2.79,y,z,side,0,.34).some(m=>['Acier patiné','Cadres anthracite','Cloisons hautes'].includes(m)));
 }
 assert.ok(cast(0,.52,-1.51,-1,0,2.77).includes('Tissu neutre'));
 assert.ok(cast(0,.52,-1.51,1,0,2.77).includes('Tissu neutre'));
 assert.ok(APARTMENT_V3_WALLS.some(c=>c.id==='support-tv-appartement'));
 for(const o of root.children){o.geometry.dispose();o.material.dispose();}
});
