import test from 'node:test';
import assert from 'node:assert/strict';
import {CHAMBRE,SEPARATION as S,SEPARATION_VIEW,canOccupy,moveArrival} from '../dist/m18bis-layout.js';

test('physical walk from the chamber into the laboratory and its glass-adjacent workshop, then back',()=>{
 let p={x:10.45,z:-113};
 for(const [x,z] of [[6.03,-113],[6.03,-121],[7.48,-125],[7.48,-133.7],[9.90,-134.1],[7.48,-133.7],[7.48,-125],[6.03,-121],[6.03,-113],[10.45,-113]]){
  p=moveArrival(p,x-p.x,z-p.z);assert.ok(Math.hypot(p.x-x,p.z-z)<.15,String([x,z,p.x,p.z]));
 }
 assert.equal(S.zFront,CHAMBRE.zBack);
 assert.ok(canOccupy(SEPARATION_VIEW.x,SEPARATION_VIEW.z));
});

test('the lab walls, console and curved chamber block the player without sharp false-collision corners',()=>{
 const c=S.core;
 assert.ok(!canOccupy(c.x,c.z));
 assert.ok(!canOccupy(c.x,c.z+c.r+.13));
 assert.ok(canOccupy(c.x-2.37,c.z+2.35));
 assert.ok(!canOccupy(S.console.x,S.console.z));
 assert.ok(S.tables.every(p=>!canOccupy(p.x,p.z)));
 assert.ok(!canOccupy(9,S.zBack-.16));
 assert.ok(!canOccupy(10.73,S.workshop.z));
 assert.ok(S.workshop.w>=5.2 && S.console.z>S.core.z+3.7);
 assert.ok(canOccupy(S.workshop.x,S.workshop.z));
});

test('Blender optics assembly remains small and uses intentional material groups',async()=>{
 const {readFileSync}=await import('node:fs'),{gunzipSync}=await import('node:zlib');
 const data=readFileSync(new URL('../dist/assets/m18bis/separation-optique.glb.gz',import.meta.url));
 assert.ok(data.length<32000);
 const bytes=gunzipSync(data),model=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)));
 assert.equal(bytes.length,148892);
 assert.ok(model.materials.some(m=>m.name==='optique'));
 assert.equal(model.meshes.flatMap(m=>m.primitives).reduce((n,p)=>n+model.accessors[p.indices].count/3,0),2088);
});

test('the rear glazing opens only at its actual door and the sample reserve can be visited and left',()=>{
 const r=S.rearBay;
 assert.ok(!canOccupy(r.x+2.25,r.z));
 assert.ok(canOccupy(r.x,r.z));
 let p={x:r.x,z:r.z+1.82};
 p=moveArrival(p,0,-4.80);
 assert.ok(p.z<r.z-2.85);
 p=moveArrival(p,0,4.80);
 assert.ok(p.z>r.z+1.78);
 assert.ok(!canOccupy(S.rearCabinet.x,S.rearCabinet.z));
});

test('the rotated console uses its visual orientation in collision checks',()=>{
 const p=S.console,c=Math.cos(p.yaw),s=Math.sin(p.yaw),world=(x,z)=>[p.x+x*c+z*s,p.z-x*s+z*c];
 assert.ok(!canOccupy(...world(p.w/2-.06,p.d/2-.06)));
 assert.ok(canOccupy(...world(-p.w/2-.34,p.d/2-.02)));
});

test('the service stations do not turn the doorway or route around the enclosure into a choke point',()=>{
 assert.ok(S.bayServices.every(p=>!canOccupy(p.x,p.z)));
 let p={x:7.22,z:-130};
 for(const [x,z] of [[7.22,-134.32],[9.90,-134.1],[9.90,-132.1],[7.22,-130]]){
  p=moveArrival(p,x-p.x,z-p.z); assert.ok(Math.hypot(p.x-x,p.z-z)<.15,String([x,z,p.x,p.z]));
 }
 assert.ok(canOccupy(13.45,-135.2));
 assert.ok(canOccupy(13.45,-136.6));
});

test('the enlarged cylinder leaves a traversable side gap beside the angled console',()=>{
 const c=S.core;
 assert.ok(c.x+c.r<S.xRight-.45);
 let p={x:11.91,z:-128.15};
 for(const [x,z] of [[11.91,-130.12],[12.15,-131.46],[11.91,-130.12],[11.91,-128.15]]){
  p=moveArrival(p,x-p.x,z-p.z);assert.ok(Math.hypot(p.x-x,p.z-z)<.15,String([x,z,p.x,p.z]));
 }
});

test('the ceiling-supported cylinder and flush threshold preserve the original chamber connection',()=>{
 assert.ok(S.sillDepth<.40);
 const start={x:6.03,z:S.zFront+1.36};
 const p=moveArrival(start,0,-6);
 const q=moveArrival(p,0,6);
 assert.ok(p.z<S.zFront-4.1);
 assert.ok(q.z>S.zFront+1.30);
 assert.ok(S.core.x+S.core.r<S.xRight-.45);
});

test('the lowered workshop ceiling and fitted preparation cabinet leave a continuous walking route',()=>{
 assert.ok(S.workshopCeiling>3.64 && S.workshopCeiling<S.h-.98);
 const x=S.prepIsland.x,z=S.prepIsland.z;
 assert.ok(!canOccupy(x,z));
 let p={x:7.20,z:S.workshop.z+.95};
 p=moveArrival(p,0,-2.62);assert.ok(p.z<S.workshop.z-1.6);
 p=moveArrival(p,2.8,0);assert.ok(p.x>9.92);
 p=moveArrival(p,0,-4.75);assert.ok(p.z<S.workshop.z-6.38);
 p=moveArrival(p,0,4.75);assert.ok(p.z>S.workshop.z-1.75);
});

test('the reserve connects to the real open service passage without a false obstacle',()=>{
 const e=S.rearAccess,c=S.sampleWall;
 assert.ok(!canOccupy(c.x,c.z));
 let p={x:e.x,z:S.rearBay.z+.83};
 p=moveArrival(p,0,-6.5);
 assert.ok(Math.abs(p.z-(S.rearBay.z+.83-6.5))<.08 && p.z<e.z-1);
 const back=moveArrival(p,0,6.5);
 assert.ok(back.z>S.rearBay.z+.80);
 assert.ok(canOccupy(e.x,e.z-.13));
 assert.ok(!canOccupy(e.x+e.w*.68,e.z-.13));
});

test('the taller case clears the ceiling and the offset rings remain inside the glazing',()=>{
 const c=S.core,f=c.model;
 assert.ok(c.glassTop<S.h-.38 && f.top<c.glassTop-.12);
 assert.ok(Math.hypot(f.dx,f.dz)+f.r+.075<c.r-.085);
 assert.ok(canOccupy(S.workshop.x,S.workshop.z));
});

test('the authored calibration chassis fits its in-game footprint and budget',async()=>{
 const {readFileSync}=await import('node:fs'),{gunzipSync}=await import('node:zlib');
 const data=readFileSync(new URL('../dist/assets/m18bis/separation-pupitre.glb.gz',import.meta.url));
 const bytes=gunzipSync(data),model=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)));
 assert.equal(bytes.length,207636);
 assert.ok(data.length<48000);
 assert.equal(model.meshes.flatMap(m=>m.primitives).reduce((n,p)=>n+model.accessors[p.indices].count/3,0),3140);
 assert.ok(model.materials.some(m=>m.name==='email'));
 const {w,d}=S.console,ps=model.meshes.flatMap(m=>m.primitives).map(p=>model.accessors[p.attributes.POSITION]);
 assert.ok(ps.every(p=>p.min[0]>-w/2-.011&&p.max[0]<w/2+.011&&p.min[2]>-d/2-.011&&p.max[2]<d/2+.011));
});
