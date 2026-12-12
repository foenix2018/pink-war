import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {ARRIVAL,BUILDINGS,GATE,HELIX_HUT,HELIX_WALL,JANUS,JANUS_LINK,SERVICE_LANE,ZONES,canOccupy,moveArrival} from '../dist/m18bis-layout.js';

test('18 bis owns nine separate sector identifiers without overriding chapter 18',()=>{
 assert.equal(ZONES.length,9);assert.equal(new Set(ZONES.map(z=>z.id)).size,9);
 assert.deepEqual(ZONES.filter(z=>z.built).map(z=>z.id),['helix','janus','archives','bunker','chercheur','separation','puits']);
 assert.match(readFileSync(new URL('../dist/niveau18bis.html',import.meta.url),'utf8'),/m18bis\.js/);
 assert.doesNotMatch(readFileSync(new URL('../dist/niveau18.html',import.meta.url),'utf8'),/m18bis\.js/);
});
test('arrival crosses the real passage but cannot cross a pier, wall, or end of the commissioned zone',()=>{
 const first=moveArrival(ARRIVAL,0,-29);assert.equal(first.x,ARRIVAL.x);assert.ok(first.z<GATE.z-12);
 assert.ok(!canOccupy(4.68,GATE.z));assert.ok(!canOccupy(-6.94,-8.15));
 assert.ok(Math.abs(moveArrival({x:4.68,z:-8},0,-11).z-GATE.z)>.65);
 assert.ok(moveArrival(first,0,-250).z>SERVICE_LANE.zBack);
});
test('original Blender entrance asset has grouped materials and fits the runtime loading budget',()=>{
 const f=readFileSync(new URL('../dist/assets/m18bis/portique.glb.gz',import.meta.url));
 assert.ok(f.length<92000);
 const bytes=gunzipSync(f);assert.equal(bytes.subarray(0,4).toString(),'glTF');assert.equal(bytes.length,515788);
 const data=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)));
 assert.equal(data.materials.length,7);
 const finish=data.materials.find(m=>m.name==='acier').pbrMetallicRoughness;
 assert.ok(finish.roughnessFactor>=.74 && finish.metallicFactor<.40);
 const glow=data.materials.find(m=>m.name==='veille').emissiveFactor;
 assert.ok(glow[0]>2*glow[1] && glow[1]>3*glow[2]);
 assert.ok(data.meshes.flatMap(m=>m.primitives).reduce((n,p)=>n+data.accessors[p.indices].count/3,0)<10000);
});

test('entry staging uses a longitudinal wall and confines the technical wing outside JANUS',()=>{
 assert.ok(HELIX_WALL.d>5*HELIX_WALL.w);
 assert.ok(!canOccupy(HELIX_HUT.x,HELIX_HUT.z));
 const wing=BUILDINGS.find(x=>x.id==='janus-services');
 assert.ok(wing.x+wing.w/2<=JANUS.xLeft);
 const p=moveArrival(ARRIVAL,-ARRIVAL.x,-27);
 assert.ok(p.z<GATE.z-8);
 assert.ok(canOccupy(JANUS.gateX,JANUS.zFront-1.6));
});

test('service lane has walkable depth and ends at the modeled metal fence',()=>{
 const start={x:0,z:JANUS.zFront+2};
 const p=moveArrival(start,0,-41);
 assert.ok(p.z<SERVICE_LANE.zBack+1.5);
 assert.ok(p.z>SERVICE_LANE.zBack);
 assert.ok(!canOccupy(0,SERVICE_LANE.zBack-.55));
 assert.ok(!canOccupy(JANUS.xLeft,JANUS.zFront-8));
});

test('JANUS link joins both buildings but maintains physical service lane clearance',()=>{
 const west=BUILDINGS.find(x=>x.id==='janus-services');
 assert.ok(Math.abs((west.x+west.w/2)-JANUS_LINK.xLeft)<.04);
 assert.ok(Math.abs(JANUS.xLeft-JANUS_LINK.xRight)<.04);
 assert.ok(JANUS_LINK.bottom>4);
 assert.ok(canOccupy(0,JANUS_LINK.z));
 assert.ok(moveArrival({x:0,z:JANUS_LINK.z+4},0,-11).z<JANUS_LINK.z-JANUS_LINK.depth/2);
});

test('the service terminus aligns with the collision boundary, not the JANUS workshop door',async()=>{
 const {SERVICE_TERMINUS}=await import('../dist/m18bis-layout.js');
 const end=SERVICE_TERMINUS;
 assert.ok(end.zFront<SERVICE_LANE.zBack && SERVICE_LANE.zBack-end.zFront<.70);
 assert.ok(end.x-end.w/2<=SERVICE_LANE.xLeft);
 assert.ok(end.x+end.w/2>=SERVICE_LANE.xRight-.06);
 assert.ok(!canOccupy(end.x,end.zFront));
 assert.ok(canOccupy(JANUS.gateX,JANUS.zFront-1.6));
});

test('the west roof rises to the connector without changing the lane clearance',async()=>{
 const {JANUS_ROOF_STEPS}=await import('../dist/m18bis-layout.js');
 const steps=JANUS_ROOF_STEPS, west=BUILDINGS.find(p=>p.id==='janus-services');
 assert.ok(steps.every(s=>s.top>west.h && s.front>s.back && s.front<west.z+west.d/2 && s.back>west.z-west.d/2));
 assert.ok(steps[0].top<steps[1].top && steps[1].top<steps[2].top);
 assert.equal(steps[2].top,JANUS_LINK.top);
 assert.ok(steps.slice(1).every((s,i)=>s.front===steps[i].back));
 assert.ok(canOccupy(0,JANUS_LINK.z));
});

test('the street cornice drops while the high roof bears on the rear connector',async()=>{
 const {JANUS_STREET_PROFILE:p}=await import('../dist/m18bis-layout.js');
 assert.ok(p.cornice<JANUS_LINK.top && p.crownTop>JANUS_LINK.top);
 assert.ok(p.crownLeft>JANUS_LINK.xLeft && p.crownLeft<JANUS_LINK.xRight);
 assert.ok(p.crownFront<JANUS_LINK.z+JANUS_LINK.depth/2+.25);
 assert.ok(p.crownFront-p.crownDepth>JANUS_LINK.z-JANUS_LINK.depth/2);
 assert.ok(canOccupy(JANUS.gateX,JANUS.zFront-1.6));
});

test('the shallow HELIX traffic table stays inside the roadway and traversable after the gate',async()=>{
 const {HELIX_CALMER:k}=await import('../dist/m18bis-layout.js');
 assert.ok(k.z+k.d/2<GATE.z-1.6 && k.w<GATE.clearWidth);
 assert.ok(k.h<.06);
 assert.ok(moveArrival({x:0,z:GATE.z+2.0},0,-11).z<k.z-k.d/2);
});

test('the marked public approach to JANUS stays open from HELIX and back',()=>{
 const from=moveArrival(ARRIVAL,-ARRIVAL.x,-38);
 assert.ok(from.z<JANUS.zFront+3 && from.z>JANUS.zFront);
 const aligned=moveArrival(from,JANUS.gateX-from.x,0);
 assert.ok(Math.abs(aligned.x-JANUS.gateX)<.01);
 const inShop=moveArrival(aligned,0,-6.8);
 assert.ok(inShop.z<JANUS.zFront-1.6);
 const outside=moveArrival(inShop,0,6.8);
 assert.ok(outside.z>JANUS.zFront);
 assert.ok(canOccupy(0,JANUS_LINK.z));
});

test('the raised crown stays outside the sloped skylight and the public opening',async()=>{
 const {JANUS_STREET_PROFILE:p}=await import('../dist/m18bis-layout.js');
 const roofAtRight=8.40+(12.02-8.40)*(p.crownRight-JANUS.xLeft)/(JANUS.x+.42-JANUS.xLeft);
 assert.ok(p.crownRight>JANUS.xLeft);
 assert.ok(roofAtRight<JANUS_LINK.top-.08);
 assert.ok(p.crownFront<JANUS.zFront-8);
 assert.ok(canOccupy(JANUS.gateX,JANUS.zFront-1.6));
});
