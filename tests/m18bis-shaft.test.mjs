import test from 'node:test';
import assert from 'node:assert/strict';
import {SEPARATION,SHAFT as S,SHAFT_VIEW,canOccupy,moveArrival,shaftSurfaceAt} from '../dist/m18bis-layout.js';

test('shaft deck has continuous real travel from reserve to causeway, then back',()=>{
 let p={x:S.x,z:SEPARATION.rearBay.z+.66};
 const goal=S.pier.zBack+.52;
 let q=moveArrival(p,0,goal-p.z);
 assert.ok(Math.abs(q.z-goal)<.10,JSON.stringify(q));
 assert.ok(Math.abs(q.x-S.x)<.01);
 let back=moveArrival(q,0,p.z-q.z);
 assert.ok(Math.abs(back.z-p.z)<.10);
 assert.ok(shaftSurfaceAt(SHAFT_VIEW.x,SHAFT_VIEW.z));
});

test('both sides of the circular walkway are playable and the pit and casing block access',()=>{
 for(const a of [-1,1]){
  const points=Array.from({length:17},(_,i)=>{const a0=a*i*Math.PI/16,r=8.65;return [S.x+Math.sin(a0)*r,S.z+Math.cos(a0)*r];});
  let p={x:points[0][0],z:points[0][1]};
  for(const [x,z] of points){
   p=moveArrival(p,x-p.x,z-p.z);assert.ok(Math.hypot(p.x-x,p.z-z)<.11,String([x,z,p.x,p.z]));
  }
 }
 assert.ok(!canOccupy(S.x,S.z));
 assert.ok(!canOccupy(S.x+3.20,S.z+2.72));
 assert.ok(!canOccupy(S.x+S.r+.03,S.z));
 assert.ok(!canOccupy(S.x+S.corridor.w*.6,S.corridor.zFront-.85));
 assert.ok(S.levels.every(y=>y>4&&y<S.ceiling-3));
});

test('the left switchbank blocks its own shape and can be approached from both sides',()=>{
 for(const a of S.consoles){
  assert.ok(!canOccupy(a.x,a.z));
  const z1=a.z+a.d/2+.63,z2=a.z-a.d/2-.68;
  assert.ok(canOccupy(a.x,z1) && canOccupy(a.x,z2));
  let p=moveArrival({x:a.x-1.37,z:z1},0,z2-z1);
  assert.ok(Math.abs(p.z-z2)<.09);
 }
});

test('the Blender plinth stays inside the shaft core silhouette',async()=>{
 const {readFileSync}=await import('node:fs'),{gunzipSync}=await import('node:zlib');
 const data=readFileSync(new URL('../dist/assets/m18bis/puits-socle.glb.gz',import.meta.url));
 const bytes=gunzipSync(data),model=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)));
 assert.equal(bytes.length,414764);
 assert.ok(data.length<90000);
 assert.equal(model.meshes.flatMap(m=>m.primitives).reduce((n,p)=>n+model.accessors[p.indices].count/3,0),5796);
 const ps=model.meshes.flatMap(m=>m.primitives).map(p=>model.accessors[p.attributes.POSITION]);
 assert.ok(ps.every(p=>p.min[0]>-S.coreRadius&&p.max[0]<S.coreRadius&&p.min[2]>-S.coreRadius&&p.max[2]<S.coreRadius));
});

test('foreground rail panels are solid, with open access around each end',()=>{
 for(const a of S.apronRails){
  assert.ok(!canOccupy(a.x,a.z));
  const z1=a.z+a.d/2+.54,z2=a.z-a.d/2-.54;
  assert.ok(canOccupy(a.x,z1)&&canOccupy(a.x,z2));
  let p=moveArrival({x:a.x+.48,z:z1},0,z2-z1);
  assert.ok(Math.abs(p.z-z2)<.09);
 }
});
