import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {COURT_TRIAGE as C,courtStretcherDatum,courtStretcherCollider,courtTriageMarks} from '../dist/m07-court-triage.js';
import {terrainHeight} from '../dist/foret.js';
import {buildCollisions,createTraversal,INTERACTIONS,ENCOUNTERS} from '../dist/m07-layout.js';
import {moveInArena} from '../dist/game-logic.js';
import {footprintContains} from '../dist/world-collision.js';

test('Blender stretcher has matching ground datum, bounds and a compact mobile asset',()=>{
 const b=readFileSync(new URL('../dist/assets/m07-evac/brancard-veille.glb',import.meta.url));
 const j=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
 assert.equal(b.toString('ascii',0,4),'glTF');assert.match(j.asset.generator,/Blender/);
 assert.equal(j.materials.length,5);assert.ok(b.length<205000);
 assert.ok(j.materials.some(m=>m.name.includes('vinyle'))&&j.materials.some(m=>m.name.includes('Aluminium')));
 const datum=courtStretcherDatum(terrainHeight),coll=courtStretcherCollider(terrainHeight);
 assert.ok(Math.abs(datum.y-terrainHeight(C.x,C.z)-.027)<1e-8);
 assert.deepEqual([datum.x,datum.z,datum.y],[coll.x,coll.z,coll.y]);
 assert.deepEqual([coll.hx,coll.hz,coll.height],[1.03,.30,1.04]);
 const marks=courtTriageMarks();
 assert.equal(marks.length,40);
 assert.ok(marks.every(m=>m.z>23&&m.z<29.45));
});
test('evacuation parking leaves both the existing radio and the onward gate clear',()=>{
 const obs=buildCollisions(),walk=createTraversal(),doc=INTERACTIONS.find(e=>e.id==='liaison'),cot=courtStretcherCollider(terrainHeight);
 assert.equal(doc.x,58);assert.equal(doc.z,30.15);
 assert.ok(!footprintContains(cot,doc.x,doc.z,.55));
 const paths=[[[56.8,20.44],[57.5,26.01],[57.83,29.87],[58.05,30.15]],[[57.8,29.3],[65.4,29.35],[70.7,30.6],[71.1,34.2]]];
 for(const path of paths)for(const route of [path,[...path].reverse()]){
  const p={x:route[0][0],z:route[0][1],elevation:3.2,grounded:true};
  for(let i=1;i<route.length;i++){
   const [ax,az]=route[i-1],[bx,bz]=route[i];
   for(let j=1;j<=48;j++){
    const x=ax+(bx-ax)*j/48,z=az+(bz-az)*j/48;
    p.elevation=walk.height(p.x,p.z);moveInArena(p,x-p.x,z-p.z,.55,obs);
    assert.ok(Math.hypot(p.x-x,p.z-z)<.1,`clear route: ${x},${z}`);
   }
  }
 }
 for(const e of Object.values(ENCOUNTERS))for(const u of e.units||[])assert.ok(!footprintContains(cot,u.x,u.z,.7));
});

test('the abandoned ambulance lenses are darkened without touching other vehicle materials',async()=>{
 const T=await import('../dist/vendor/three.webgpu.min.js');
 const {wearM07CourtWreck}=await import('../dist/m07-court-triage.js');
 const original=new T.MeshPhysicalMaterial({color:0x0066c9,emissive:0x002a72,emissiveIntensity:.12});
 const g=new T.Group(),lens=new T.Mesh(new T.BoxGeometry(1,1,1),original);g.add(lens);
 assert.equal(wearM07CourtWreck(g),1);
 assert.equal(lens.material.emissiveIntensity,0);
 assert.equal(original.emissiveIntensity,.12);
});

test('actual RLH ambulance and Blender cot match metre envelopes, four round tyres and ground contact',async()=>{
 const T=await import('../dist/vendor/three.webgpu.min.js');
 const {GLTFLoader}=await import('../dist/vendor/addons/loaders/GLTFLoader.js');
 const {createRescueVehicle}=await import('../dist/rescue-vehicle-detail.js');
 const {fitM07Ambulance,fitM07MetricModel,m07AmbulanceCollider,M07_AMBULANCE:V,M07_STRETCHER:P}=await import('../dist/m07-evac-metric.js');
 const saved=globalThis.document;globalThis.document={createElement:()=>({getContext:()=>new Proxy({}, {get:()=>()=>{}})})};
 let m;
 try { m=createRescueVehicle(T,{kind:'vsav',length:5,width:2.4,low:true,burnt:true}); } finally { globalThis.document=saved; }
 const bounds=o=>new T.Box3().setFromObject(o,true),tol=(a,b)=>assert.ok(Math.abs(a-b)<.00075,`${a} does not match ${b}`);
 const verify=(model,p)=>{
  const box=bounds(model),a=box.getSize(new T.Vector3());tol(a.x,p.length);tol(a.y,p.height);tol(a.z,p.width);
  tol(box.min.y,0);
 };
 fitM07Ambulance(T,m);verify(m,V);
 let wheels=0;
 m.traverse(o=>{
  if(/^ROUE_(ARRIERE|AVANT_DIRECTION)$/.test(o.name)){
   const b=bounds(o),p=b.getSize(new T.Vector3());
   tol(p.x,V.tyreDiameter);tol(p.y,V.tyreDiameter);tol(p.z,V.tyreWidth);tol(b.min.y,0);wheels++;
  }
 });
 assert.equal(wheels,4);
 const buffer=readFileSync(new URL('../dist/assets/m07-evac/brancard-veille.glb',import.meta.url));
 const cot=(await new GLTFLoader().parseAsync(buffer.buffer.slice(buffer.byteOffset,buffer.byteOffset+buffer.byteLength),'')).scene;
 assert.ok(bounds(cot).getSize(new T.Vector3()).x<2.11); // handles truly shortened in Blender
 fitM07MetricModel(T,cot,P);verify(cot,P);
 const a=m07AmbulanceCollider(terrainHeight),d=courtStretcherCollider(terrainHeight);
 assert.deepEqual([a.hx*2,a.hz*2,a.height],[V.length,V.width,V.height]);
 assert.ok(!footprintContains(a,d.x,d.z,d.hx));
 const z=C.bay;
 for(const e of [a,d]){
  const c=Math.abs(Math.cos(e.yaw)),s=Math.abs(Math.sin(e.yaw));
  assert.ok(e.x-e.hx*c-e.hz*s>z.x1 && e.x+e.hx*c+e.hz*s<z.x2);
  assert.ok(e.z-e.hx*s-e.hz*c>z.z1 && e.z+e.hx*s+e.hz*c<z.z2);
 }
});
