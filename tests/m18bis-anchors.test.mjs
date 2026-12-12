import test from 'node:test';
import assert from 'node:assert/strict';
import {ANCHORS as A, ANCHORS_VIEW, canOccupy, moveArrival, arrivalGroundAt} from '../dist/m18bis-layout.js';
test('the open shaft, access passage and control room connect continuously both ways',()=>{
 const start={x:A.x,z:-165.2},p=moveArrival(start,0,-10.65);
 assert.ok(p.z< -175.70);
 assert.ok(moveArrival(p,0,10.65).z> -165.23);
 assert.ok(!canOccupy(A.x+1.79,-170));
 assert.ok(canOccupy(ANCHORS_VIEW.x,ANCHORS_VIEW.z));
});
test('only the seven steps provide access to the upper inspection deck',()=>{
 const x=(A.stairs.x0+A.stairs.x1)/2;
 const p=moveArrival({x,z:A.stairs.z1+.65},0,-3.15);
 assert.ok(p.z<A.stage.z1&&arrivalGroundAt(p.x,p.z)===A.stage.rise);
 const q=moveArrival(p,0,3.15);
 assert.equal(arrivalGroundAt(q.x,q.z),0);
 const edge=moveArrival({x:4.48,z:A.stairs.z1+.55},0,-3.50);
 assert.ok(edge.z>A.stage.z1);
});
test('console and rack footprints remain solid and the room opens only through the defined access',()=>{
 for(const item of [A.desk,...A.racks])assert.ok(!canOccupy(item.x,item.z));
 assert.ok(canOccupy(5.90,A.desk.z));
 assert.ok(!canOccupy(A.exit.x+1.57,A.zBack-.52));
 assert.ok(canOccupy(A.exit.x,A.zBack-.52));
});
test('the authored console fits its physical collision and compressed budget',async()=>{
 const {readFileSync}=await import('node:fs'),{gunzipSync}=await import('node:zlib');
 const data=readFileSync(new URL('../dist/assets/m18bis/ancrages-pupitre.glb.gz',import.meta.url));
 const bytes=gunzipSync(data),model=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)));
 assert.equal(bytes.length,453468);
 assert.ok(data.length<72000);
 const primitives=model.meshes.flatMap(m=>m.primitives);
 assert.ok(primitives.reduce((n,p)=>n+model.accessors[p.indices].count/3,0)<6000);
 for(const p of primitives){
  const pos=model.accessors[p.attributes.POSITION];
  assert.ok(pos.min[0]>=-A.desk.w*.5&&pos.max[0]<=A.desk.w*.5);
  assert.ok(pos.min[2]>=-A.desk.d*.5&&pos.max[2]<=A.desk.d*.5);
 }
});
test('the angled bays keep the landing accessible, with a service route in front of every bay',()=>{
 let p=moveArrival({x:2.08,z:-178.0},0,-2.8);
 assert.equal(arrivalGroundAt(p.x,p.z),A.stage.rise);
 const pts=A.racks.map(b=>[b.x+.95,b.z+.90]);
 for(const [x,z] of pts){
  p=moveArrival(p,x-p.x,z-p.z);assert.ok(Math.hypot(p.x-x,p.z-z)<.03);
  assert.equal(arrivalGroundAt(p.x,p.z),A.stage.rise);
 }
});
test('the side skins and rear service panels remain behind player clearance',()=>{
 assert.ok(!canOccupy(A.xLeft+.43,-176.5));
 assert.ok(!canOccupy(A.xRight-.43,-176.5));
 assert.ok(!canOccupy(5.9,A.zBack+.77));
 assert.ok(canOccupy(5.9,A.zBack+1.04));
});
