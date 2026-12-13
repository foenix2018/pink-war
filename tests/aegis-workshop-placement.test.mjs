import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createAegisRoomFixtures} from '../dist/aegis-room-fixtures.js';
import {parsePWM} from '../dist/blender-models.js';
import {createWorkshopChair} from '../dist/aegis-workshop-chair.js';
import {installApartmentV3,redistributeApartmentMesh} from '../dist/aegis-apartment-v3.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {extendRefugeLayout} from '../dist/aegis-refuge-layout.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {installGymFurniture} from '../dist/aegis-gym-art.js';
import {installOutfitLockers} from '../dist/aegis-outfit-lockers.js';
import {extendFitnessLayout} from '../dist/hideout-fitness.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {installNoxTable,NOX_TABLE} from '../dist/nox-repair.js';
import {legacyWorkshopChairPoint,legacyWorkshopBenchPoint,WORKSHOP_BENCH,WORKSHOP_CHAIR,workshopBenchPoint} from '../dist/aegis-workshop-placement.js';

const asset=f=>new URL('../dist/assets/hideout/'+f,import.meta.url);
function fixture(){
 const l=JSON.parse(fs.readFileSync(asset('layout.json')));
 extendAegisLayout(l);extendRefugeLayout(l);normalizeDistrictPlan(l);installGymFurniture(l);installOutfitLockers(l);extendFitnessLayout(l);
 return installApartmentV3(l);
}

test('full desk and chair hug the wall opposite NOX, without losing any station access',()=>{
 const l=fixture(),top=l.colliders.find(x=>x.kind==='Atelier nanométrique'&&Math.abs(x.hx-2.75)<.02);
 assert.deepEqual([top.x,top.z],[WORKSHOP_BENCH.x,WORKSHOP_BENCH.z]);
 assert.ok(top.z-top.hz>=3.465&&top.z-top.hz<=3.52);
 assert.ok(NOX_TABLE.z-top.z>6);
 assert.ok(WORKSHOP_CHAIR.z-top.z<1);
 assert.ok(l.colliders.filter(c=>c.kind===WORKSHOP_CHAIR.kind).length===1);
 for(const found of [false,true]){
  installNoxTable(l,found);const nav=createHideoutNavigation(l);
  for(const s of l.stations.filter(s=>['workshop','robots','nox-table'].includes(s.id))){
   assert.ok(nav.free(s.x,s.z),s.id+' blocked with NOX='+found);
   assert.ok(nav.path(l.spawn,s)?.length,s.id+' disconnected');
  }
  assert.ok(nav.clear({x:5.22,z:9.10},{x:8.52,z:7.45}),'entry aisle');
  assert.ok(nav.free(7.7,9.4),'old chair is in open floor');
  assert.ok(!nav.free(WORKSHOP_CHAIR.x,WORKSHOP_CHAIR.z),'new chair is solid');
 }
});

test('chair is a correctly sized four-batch model with floor-standing wheels',()=>{
 const a=createWorkshopChair(T,{low:true}),b=new T.Box3().setFromObject(a.root,true);
 const size=b.getSize(new T.Vector3());
 assert.equal(a.root.children.length,4);assert.ok(Math.abs(b.min.y-WORKSHOP_CHAIR.y)<.014);
 assert.ok(size.x>.46&&size.x<.65&&size.z>.45&&size.z<.65&&size.y>.80&&size.y<.92);
 assert.ok(a.root.children.every(mesh=>mesh.castShadow&&mesh.receiveShadow));a.dispose();
});

test('original visible furniture carries its own size to the new wall; old chair triangles disappear',()=>{
 const data=gunzipSync(fs.readFileSync(asset('planque.pwm.gz')));
 const a=parsePWM(T,data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength)).primitives;
 function contains(primitives,inside){
  let n=0;for(const {material,geometry:g} of primitives){
   if(['Sol graphite','Panorama Vesper','Néons de plafond'].includes(material))continue;
   const p=g.attributes.position,q=g.index;
   for(let i=0;i<q.count;i+=3)if([q.getX(i),q.getX(i+1),q.getX(i+2)].every(v=>inside(p.getX(v),p.getY(v),p.getZ(v))))n++;
  }return n;
 }
 const oldChair=contains(a,legacyWorkshopChairPoint),oldDesk=contains(a,legacyWorkshopBenchPoint);
 assert.ok(oldChair>150&&oldDesk>1000);
 redistributeApartmentMesh(T,a);
 const original=workshopBenchPoint({x:0,z:0});
 assert.equal(contains(a,(x,y,z)=>legacyWorkshopChairPoint(x,y,z-8.20)),0); // former world position
 assert.ok(contains(a,(x,y,z)=>legacyWorkshopBenchPoint(x-original.x,y,z-original.z))>=oldDesk*.95);
});

test('tray, roll and sensor remain planted on their moved tabletop',()=>{
 const f=createAegisRoomFixtures(T,{low:true,apartmentV3:true});
 f.update({x:6.52,z:4.59,elevation:0});
 const g=f.root.getObjectByName('Objets / atelier');assert.ok(g);
 const b=new T.Box3().setFromObject(g,true);
 assert.ok(b.min.z>=WORKSHOP_BENCH.z-.72&&b.max.z<=WORKSHOP_BENCH.z+.72);
 assert.ok(b.min.y>.91&&b.min.y<1.01,'tray is on the tabletop');
 f.dispose();
});
