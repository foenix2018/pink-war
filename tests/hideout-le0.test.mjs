import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {extendRefugeLayout} from '../dist/aegis-refuge-layout.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {installGymFurniture} from '../dist/aegis-gym-art.js';
import {installOutfitLockers} from '../dist/aegis-outfit-lockers.js';
import {extendFitnessLayout} from '../dist/hideout-fitness.js';
import {installApartmentV3} from '../dist/aegis-apartment-v3.js';
import {createHideoutDoorState} from '../dist/hideout-doors.js';
import {planqueSolides,planqueVide} from '../dist/planque-solides.js';
import {installNoxTable} from '../dist/nox-repair.js';
import {createLE0Flight,createHideoutLE0,LE0_DOCK,LE0_REBUILT_DOCK,le0DockForLayout,le0LandedHeight,LE0_FLIGHT,LE0_ROOMS,le0RestWindow,le0MeshFree} from '../dist/hideout-le0.js';
import {footprintContains} from '../dist/world-collision.js';
function layout(hero='ghju',newDecor=true,nox=true){
 const l=JSON.parse(fs.readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
 extendAegisLayout(l);extendRefugeLayout(l);normalizeDistrictPlan(l);installGymFurniture(l);installOutfitLockers(l);extendFitnessLayout(l);installApartmentV3(l,{hero});installNoxTable(l,nox);
 if(newDecor){const pieces=['centre','est','ouest'];l.colliders=l.colliders.filter(c=>!planqueVide(pieces,c)).concat(planqueSolides(pieces));}
 return l;
}
const awake=()=>new Date(2026,11,24,10,0);
function rng(seed=123){return()=>((seed=(seed*1664525+1013904223)>>>0)/2**32);}
const packed=fs.readFileSync(new URL('../dist/assets/hideout/le0-planque.glb.gz',import.meta.url));
const raw=gunzipSync(packed),json=JSON.parse(raw.subarray(20,20+raw.readUInt32LE(12)).toString());
test('LE-0 is the distinct Blender V3 model with radar ears, optical LED and rotor, under 500 KiB',()=>{
 assert.ok(packed.length<500*1024);
 const N=json.nodes;for(const name of ['LE0_Body','LE0_Dock','LE0_Turbine','LE-0 / Body / LED centrale jaune opalin'])assert.ok(N.some(n=>n.name===name),name);
 assert.ok(json.meshes.length<=18);
 const tri=json.meshes.flatMap(m=>m.primitives).reduce((s,p)=>s+json.accessors[p.indices].count/3,0);
 assert.ok(tri<31000);
 assert.ok(json.materials.some(m=>m.name==='LED jaune'&&m.emissiveFactor?.[0]>m.emissiveFactor?.[2]*2));assert.ok(json.meshes.some(m=>m.extras?.targetNames?.includes('Closed')));
});
test('station entirely rests on the actual relocated tabletop; not occupied by the existing dispatch bench',()=>{
 const l=layout(),top=l.colliders.find(x=>x.kind==='Atelier nanométrique'&&Math.abs(x.hx-2.75)<.02);
 assert.ok(top);assert.ok(Math.abs((top.y+top.height)-LE0_DOCK.y)<1e-6);
 assert.equal(le0DockForLayout(l),LE0_REBUILT_DOCK);assert.equal(le0DockForLayout(layout('lylu',false)),LE0_DOCK);
 assert.ok(Math.abs(top.x-LE0_DOCK.x)+.181<top.hx&&Math.abs(top.z-LE0_DOCK.z)+.183<top.hz);
 assert.ok(LE0_DOCK.x<8.93+.15-.94);
 const g=createLE0Flight(l,{now:awake});assert.ok(g.grid.free(LE0_DOCK.x,LE0_DOCK.z));
 assert.ok(g.grid.verticalSafe(LE0_DOCK.x,LE0_DOCK.z,le0LandedHeight(LE0_REBUILT_DOCK),LE0_FLIGHT.height));
});
test('the actual Blender replacement desktop spans every corner and edge of the pad at 0.8965 m',()=>{
 const b=gunzipSync(fs.readFileSync(new URL('../dist/assets/planque/est.bin.gz',import.meta.url))),size=b.readUInt32LE(4),h=JSON.parse(b.subarray(8,8+size).toString()),base=8+size;
 const sample=(x,z)=>{
  const hits=[];
  for(const g of h.groups.filter(q=>q.role==='planche')){
   const p=i=>[0,1,2].map(k=>h.lo[k]+b.readUInt16LE(base+g.p+6*i+2*k)/65535*h.ext[k]);
   for(let j=0;j<g.ni;j+=3){const [a,c,d]=[j,j+1,j+2].map(i=>p(b.readUInt32LE(base+g.i+4*i)));
    const ux=c[0]-a[0],uz=c[2]-a[2],vx=d[0]-a[0],vz=d[2]-a[2],rx=x-a[0],rz=z-a[2],den=ux*vz-uz*vx;
    if(Math.abs(den)<1e-10)continue;const u=(rx*vz-rz*vx)/den,v=(ux*rz-uz*rx)/den;
    if(u>=-1e-5&&v>=-1e-5&&u+v<=1.00001){const y=a[1]+u*(c[1]-a[1])+v*(d[1]-a[1]);if(y>.7&&y<1.1)hits.push(y);}
   }
  }
  return Math.max(...hits);
 };
 for(const dx of [-.18,0,.18])for(const dz of [-.1825,0,.17])assert.ok(Math.abs(sample(LE0_DOCK.x+dx,LE0_DOCK.z+dz)-LE0_REBUILT_DOCK.y)<.0002);
});
test('actual remodeled apartment: real door commands, all 7 permitted rooms, 1000 seconds, multiple charges and no collision',()=>{
 const l=layout(),d=createHideoutDoorState(l);const requested=new Set();
 const f=createLE0Flight(l,{random:rng(),now:awake,doorStates:d.snapshot,doorBodies:()=>d.colliders,openDoor:id=>{requested.add(id);d.open(id);}});
 const rooms=new Set();let visits=0,charge=0;let previous=f.snapshot();
 for(let i=0;i<10000;i++){d.update(.10,{x:0,z:30,elevation:-4.6});f.update(.10);const q=f.snapshot();rooms.add(q.room);
  assert.ok(Math.abs(q.x)<10.53&&q.z<11.15&&q.z>-11.15&&q.y>1.10&&q.y<1.63);
  if(q.y>=LE0_FLIGHT.height-.001){
   assert.ok(f.grid.free(q.x,q.z),'static obstacle or partition');assert.ok(le0MeshFree(q.x,q.z),'visible Blender surface');assert.ok(f.grid.clear(previous,q,q.y),'continuous swept segment');
   assert.ok(!d.colliders.some(b=>!b.noCollision&&q.y+LE0_FLIGHT.above>b.y&&q.y-LE0_FLIGHT.below<b.y+b.height&&footprintContains(b,q.x,q.z,LE0_FLIGHT.radius)),'moving leaf');
  }
  if(q.charges>charge){charge=q.charges;assert.ok(Math.hypot(q.x-LE0_DOCK.x,q.z-LE0_DOCK.z)<.001);assert.ok(Math.abs(q.y-le0LandedHeight(LE0_REBUILT_DOCK))<.001);}
  visits=q.visits;assert.ok(Math.hypot(q.x-previous.x,q.z-previous.z)<.11);previous=q;
 }
 for(const room of LE0_ROOMS)assert.ok(rooms.has(room),room);
 for(const id of ['atelier','gym','armurerie','tenues'])assert.ok(requested.has(id),id);
 assert.ok(!requested.has('aegis-apartment')&&!requested.has('suite-ghju')&&!requested.has('suite-lylu'));
 assert.ok(visits>=20&&charge>=7);
 const q=f.snapshot();f.update(.1,{active:false});assert.deepEqual(f.snapshot(),q);
});
test('fallback original apartment layout still keeps the dock accessible with both heroes and NOX absent',()=>{
 for(const hero of ['ghju','lylu']){
  const l=layout(hero,false,false),d=createHideoutDoorState(l),f=createLE0Flight(l,{random:rng(7),now:awake,doorStates:d.snapshot,doorBodies:()=>d.colliders,openDoor:d.open});
  for(let i=0;i<1500;i++){d.update(.1,{x:0,z:20,elevation:-4.6});f.update(.1);const q=f.snapshot();if(q.y>=LE0_FLIGHT.height-.001)assert.ok(f.grid.free(q.x,q.z));}
  assert.ok(f.snapshot().travel>20&&f.snapshot().charges>=1);
 }
});
test('actual GLB loads once only on arrival, fixed dock, rotor movement, frozen pause, and no leaks',async()=>{
 globalThis.ProgressEvent??=class extends Event {constructor(type,opts={}){super(type);Object.assign(this,opts);}};
 const loader=new GLTFLoader(),gltf=await loader.parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
 const scene=new T.Scene(),l=layout(),calls=[];
 const a=createHideoutLE0(T,{scene,layout:l,now:awake,loadModel:async()=>{calls.push(1);return gltf.scene;}});
 a.update(.1,{player:{x:0,z:30,elevation:-4.6}});assert.equal(calls.length,0);
 a.update(.1,{player:{x:0,z:8,elevation:0}});await a.ensure();assert.equal(calls.length,1);assert.equal(a.snapshot().loaded,true);
 const dock=a.root.getObjectByName('LE-0 / socle de recharge sur établi'),bb=new T.Box3().setFromObject(dock,true);
 assert.ok(Math.abs(bb.min.y-LE0_REBUILT_DOCK.y)<.002);assert.ok(Math.abs(bb.getCenter(new T.Vector3()).x-LE0_DOCK.x)<.01);
 const models=a.root.getObjectByName('LE-0 / sphère V3');let seen=0;
 for(let i=0;i<45;i++)a.update(.1,{player:{x:0,z:8,elevation:0}});assert.ok(a.snapshot().y>1.35);
 assert.ok(a.snapshot().triangles<31000&&a.snapshot().draws<=18);
 const before=a.snapshot(),rotation=models.getObjectByName('LE0_Turbine').rotation.y;
 a.update(.1,{player:{x:0,z:8,elevation:0},active:false});
 assert.deepEqual({...a.snapshot(),smoke:before.smoke,speaking:before.speaking},before);assert.equal(models.getObjectByName('LE0_Turbine').rotation.y,rotation);
 const r=new Set();a.root.traverse(o=>{if(o.geometry)r.add(o.geometry);if(o.material)r.add(o.material);});
 const counts=[];for(const x of r){let i=counts.length;counts.push(0);x.addEventListener('dispose',()=>counts[i]++);}
 a.dispose();a.dispose();assert.equal(scene.children.length,0);assert.ok(counts.every(n=>n===1));
});


test('regression against the actual Blender room surfaces: old false-free positions are blocked, all roots remain traversable',()=>{
 const l=layout(),d=createHideoutDoorState(l);for(const seed of [7,11,77,91]){
  const f=createLE0Flight(l,{random:rng(seed),now:awake,doorStates:d.snapshot,doorBodies:()=>d.colliders,openDoor:d.open});let before=f.snapshot();const seen=new Set();
  for(let i=0;i<10000;i++){d.update(.1,{x:0,z:30,elevation:-4.6});f.update(.1);const q=f.snapshot();seen.add(q.room);
   if(q.y>=LE0_FLIGHT.height-.001){assert.ok(le0MeshFree(q.x,q.z));assert.ok(f.grid.clear(before,q,q.y));}
   assert.ok(Math.hypot(q.x-before.x,q.z-before.z)<=.105001);before=q;
  }
  for(const name of LE0_ROOMS)assert.ok(seen.has(name),`${seed}: ${name}`);assert.ok(f.snapshot().charges>=7);
 }
 assert.equal(le0MeshFree(2.371221533670565,-.4171594114448384),false);
 assert.equal(le0MeshFree(7.99,-4.68),false);
});
test('local device schedule: night, nap, one-minute approach, midnight and wake',()=>{
 const at=(h,m=0,s=0)=>new Date(2026,11,24,h,m,s);
 for(const [h,m,s,expected] of [[6,59,59,'night'],[7,0,0,null],[12,58,59,null],[12,59,0,'nap-soon'],[13,0,0,'nap'],[13,59,59,'nap'],[14,0,0,null],[21,59,0,'night-soon'],[22,0,0,'night'],[0,0,0,'night']])assert.equal(le0RestWindow(at(h,m,s)),expected);
 const l=layout(),d=createHideoutDoorState(l);let date=at(10);
 const f=createLE0Flight(l,{now:()=>date,random:rng(11),doorStates:d.snapshot,doorBodies:()=>d.colliders,openDoor:d.open});
 function advance(n){let last=f.snapshot();for(let i=0;i<n*10;i++){d.update(.1,{x:0,z:30,elevation:-4.6});f.update(.1);const q=f.snapshot();assert.ok(Math.hypot(q.x-last.x,q.z-last.z)<=.105001);assert.ok(Math.abs(q.y-last.y)<=.054001);last=q;}}
 advance(40);assert.notEqual(f.snapshot().phase,'charge');date=at(12,59);advance(60);let q=f.snapshot();assert.equal(q.phase,'sleep');assert.equal(q.rest,'nap-soon');assert.ok(Math.hypot(q.x-LE0_DOCK.x,q.z-LE0_DOCK.z)<.001);assert.ok(Math.abs(q.y-le0LandedHeight(LE0_REBUILT_DOCK))<.001);
 date=at(13);advance(200);assert.equal(f.snapshot().phase,'sleep');assert.equal(f.snapshot().travel,q.travel);date=at(14);advance(5);assert.ok(f.snapshot().y>1.3);advance(32);date=at(22);advance(60);assert.equal(f.snapshot().phase,'sleep');date=at(6,59,59);advance(100);assert.equal(f.snapshot().rest,'night');date=at(7);advance(5);assert.ok(f.snapshot().y>1.3);
});
test('unavailable door never acts as a teleporter; fallback and actual meshes retain a safe stop',()=>{
 const l=layout(),d=createHideoutDoorState(l),f=createLE0Flight(l,{now:awake,random:rng(7),doorStates:d.snapshot,doorBodies:()=>d.colliders,openDoor:()=>{}});let last=f.snapshot();
 for(let i=0;i<1500;i++){d.update(.1,{x:0,z:30,elevation:-4.6});f.update(.1);let q=f.snapshot();assert.ok(Math.hypot(q.x-last.x,q.z-last.z)<=.105001);assert.ok(!d.colliders.some(b=>!b.noCollision&&q.y+LE0_FLIGHT.above>b.y&&q.y-LE0_FLIGHT.below<b.y+b.height&&footprintContains(b,q.x,q.z,LE0_FLIGHT.radius)));if(q.y>=LE0_FLIGHT.height-.001)assert.ok(le0MeshFree(q.x,q.z));last=q;}
 assert.equal(f.snapshot().room,'atelier');
});
test('actual rendered LED dims and turbine stops on the physical dock during rest, then restarts',async()=>{
 globalThis.ProgressEvent??=class extends Event {constructor(type,opts={}){super(type);Object.assign(this,opts);}};
 const gltf=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');let date=new Date(2026,11,24,23,0);
 const a=createHideoutLE0(T,{scene:new T.Scene(),layout:layout(),now:()=>date,loadModel:async()=>gltf.scene});const player={x:0,z:8,elevation:0};a.update(.1,{player});await a.ensure();
 const m=a.root.getObjectByName('LE-0 / sphère V3'),r=m.getObjectByName('LE0_Turbine'),led=m.getObjectByName('LE-0__Body__LED_centrale_jaune_opalin').material,original=1.5,angle=r.rotation.y;
 assert.equal(a.snapshot().phase,'sleep');assert.equal(a.snapshot().shutter,1);assert.equal(a.snapshot().smoke,false);assert.equal(a.say('joie',{sound:false}),false);assert.ok(led.emissiveIntensity<original*.1);for(let i=0;i<100;i++)a.update(.1,{player});assert.equal(a.snapshot().phase,'sleep');assert.equal(r.rotation.y,angle);assert.ok(led.emissiveIntensity<original*.1);assert.equal(a.snapshot().y,le0LandedHeight(LE0_REBUILT_DOCK));
 date=new Date(2026,11,25,7,0);for(let i=0;i<50;i++)a.update(.1,{player});assert.equal(led.emissiveIntensity,original);assert.ok(r.rotation.y!==angle);assert.ok(a.snapshot().y>1.3);assert.ok(a.snapshot().shutter<.01);assert.ok(a.snapshot().smoke);assert.equal(a.say('joie',{sound:false}),true);assert.equal(a.snapshot().speaking,true);a.stopSpeaking();assert.equal(a.snapshot().speaking,false);assert.ok(a.requestCharge());for(let i=0;i<800;i++){a.update(.1,{player});if(a.snapshot().phase==='charge')break;}assert.equal(a.snapshot().phase,'charge');assert.equal(a.snapshot().smoke,false);a.dispose();
});
