import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {parsePWM} from '../dist/blender-models.js';
import {APARTMENT_V3_DOORS,APARTMENT_V3_SUITE_DOORS,APARTMENT_V3_WALLS,redistributeApartmentMesh} from '../dist/aegis-apartment-v3.js';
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
