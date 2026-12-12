import test from 'node:test';
import assert from 'node:assert/strict';
import {CORE_ACCESS as A, CORE_VIEW, CORE_ENTRY_VIEW, canOccupy, moveArrival, arrivalGroundAt} from '../dist/m18bis-layout.js';
test('the access passage joins the anchors and forecourt continuously in both directions',()=>{
 const start={x:CORE_ENTRY_VIEW.x,z:CORE_ENTRY_VIEW.z};
 const to=moveArrival(start,0,-13.80);
 assert.ok(to.z<-199.1);
 const back=moveArrival(to,0,13.8);
 assert.ok(Math.abs(back.z-start.z)<.06);
 assert.ok(!canOccupy(A.x+1.49,-190.2));
 assert.ok(canOccupy(CORE_VIEW.x,CORE_VIEW.z));
});
test('broad steps reach the closed historical core door without an invisible bypass',()=>{
 const start={x:A.x,z:A.stairs.zFront+.8};
 const to=moveArrival(start,0,-10);
 assert.ok(to.z>A.zBack&&to.z<A.zBack+.48);
 assert.equal(arrivalGroundAt(to.x,to.z),A.stairs.rise);
 const back=moveArrival(to,0,4.90);
 assert.equal(arrivalGroundAt(back.x,back.z),0);
 for(const d of [0,5.25,-5.25,8,-8])assert.ok(!canOccupy(A.x+d,A.zBack-.38));
 assert.ok(!canOccupy(A.x+5.88,-212.3));
});
test('the Blender bulkhead is centered and sized for the modeled frame', async()=>{
 const {readFileSync}=await import('node:fs'),{gunzipSync}=await import('node:zlib');
 const data=readFileSync(new URL('../dist/assets/m18bis/coeur-porte.glb.gz',import.meta.url));
 const bytes=gunzipSync(data),model=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)));
 assert.equal(bytes.length,1263076);
 assert.ok(data.length<235000);
 const prim=model.meshes.flatMap(m=>m.primitives);
 assert.ok(prim.reduce((n,p)=>n+model.accessors[p.indices].count/3,0)<17200);
 const pos=prim.map(p=>model.accessors[p.attributes.POSITION]);
 assert.ok(pos.every(p=>p.min[0]>-A.door.r-.04&&p.max[0]<A.door.r+.04&&p.min[1]>-A.door.r-.04&&p.max[1]<A.door.r+.04));
});
test('the service-pier feet and forecourt edge physically block the player',()=>{
 for(const item of A.solids.filter(v=>v.w<1.6))assert.ok(!canOccupy(item.x,item.z));
 assert.ok(!canOccupy(A.x-5.0,A.zFront-.20));
 assert.ok(canOccupy(A.x-4.8,A.zFront-.73));
});
test('the new double leaf and its seams have structural depth',async()=>{
 const {readFileSync}=await import('node:fs'),{gunzipSync}=await import('node:zlib');
 const data=gunzipSync(readFileSync(new URL('../dist/assets/m18bis/coeur-porte.glb.gz',import.meta.url)));
 const m=JSON.parse(data.subarray(20,20+data.readUInt32LE(12)));
 const ps=m.meshes.flatMap(v=>v.primitives);
 const b=ps.map(p=>m.accessors[p.attributes.POSITION]);
 assert.ok(Math.max(...b.map(v=>v.max[2]))-Math.min(...b.map(v=>v.min[2]))>.91);
 assert.ok(ps.every(p=>p.attributes.TEXCOORD_0!==undefined));
});
test('the raised side terrace does not collide with the center of the forecourt route',()=>{
 assert.ok(!canOccupy(A.terrace.x1-.12,-206.6));
 assert.ok(canOccupy(A.x,-206.6));
});
test('the directional signs leave safe margins for whole words and clear the jambs',async()=>{
 const {CORE_SIGNS,coreSignFont}=await import('../dist/m18bis-layout.js');
 assert.deepEqual(CORE_SIGNS.map(s=>s.lines),[['ACCÈS','AU CŒUR','›››'],['HELIX']]);
 for(const s of CORE_SIGNS){
  const font=coreSignFont(512,512*s.h/s.w,42,s.lines,(v,n)=>v.length*n*.67);
  assert.ok(font>65&&s.dz>1.65);
  assert.ok(s.lines.every(v=>v.length*font*.67<=428));
 }
 assert.ok(CORE_SIGNS.every(s=>Math.abs(s.dx)-s.w*.5>6.70));
});
