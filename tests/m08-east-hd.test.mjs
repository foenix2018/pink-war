import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {planEastHD,renderEastHD,EAST_HD_CENTER_LAMPS,EAST_HD_DUCTS,EAST_HD_DRAINS,EAST_HD_EDGE_RUNS} from '../dist/m08-east-hd.js';
import {EAST_CEILING_LIMITS,planEastCables} from '../dist/m08-east-corridor.js';
test('the east ceiling stays under its existing roof, with no overlapping panels or covered fixtures',()=>{
 const panels=planEastHD();
 for(const [i,p] of panels.entries()){
  assert.ok(p.y>3.64&&p.y<3.965&&p.z1>EAST_CEILING_LIMITS.z1&&p.z2<EAST_CEILING_LIMITS.z2);
  assert.ok(!EAST_HD_CENTER_LAMPS.some(z=>p.z1<z+.33&&p.z2>z-.33));
  assert.ok(!panels.slice(0,i).some(b=>p.x1<b.x2&&p.x2>b.x1&&p.z1<b.z2&&p.z2>b.z1));
 }
 assert.ok(panels.length>20);
});
test('both ducts clear the existing cable runs; flanges share a draw batch',()=>{
 const out=[];const M={eastHDPipe:new T.MeshStandardMaterial(),eastHDCollar:new T.MeshStandardMaterial()};
 const stats=renderEastHD({T,M,low:true,add:m=>out.push(m),piece(){},quad(){},floorRect(){}});
 assert.deepEqual(out.map(o=>o.count),[2,18]);assert.equal(stats.ductBatches,2);
 for(const x of EAST_HD_DUCTS)for(const cable of planEastCables()){
  assert.ok(cable.points.every(([cx,y])=>Math.hypot(x-cx,3.414-y)>.104+cable.radius));
 }
});


test('flush drains flank the existing lane without crossing it',()=>{
 assert.equal(EAST_HD_DRAINS.length,10);
 assert.ok(EAST_HD_EDGE_RUNS.every(([x1,x2])=>x2<85.29||x1>90.71));
 assert.ok(EAST_HD_DRAINS.every(e=>(e.x+.105<85.29||e.x-.105>90.71)&&e.z-.55>-37.98&&e.z+.55<-5.58));
});

test('metal cassettes have a folded rim, visible clips and three closed service covers',async()=>{
 const {renderEastCassettes,EAST_CASSETTE_PLANE}=await import('../dist/m08-east-hd.js');
 const m={eastHDRim:'rim',eastHDCeilingAlt:'soffit',eastHDCeiling:'skin'},draws=[];
 const panels=planEastHD(),stats=renderEastCassettes(m,panels,(...args)=>draws.push(args));
 assert.equal(stats.inspection,3);
 assert.ok(stats.cassettes>=75&&stats.cassettes<=120);
 assert.equal(draws.filter(d=>d[0]==='rim'&&d[4]===true).length,8*stats.cassettes);
 assert.ok(draws.every(d=>d[1][1]>=EAST_CASSETTE_PLANE-.013));
 assert.ok(draws.some(d=>d[1][1]>EAST_CASSETTE_PLANE+.023));
});
