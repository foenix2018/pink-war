import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {m07RoadWearMask,m07RoadFinish,m07LisiereRoadClear} from '../dist/m07-lisiere-asphalt.js';
import {m07EntryStrips,m07GateLane,gateApronEdges} from '../dist/m07-aegis-entry.js';

const route=[[-100,84.7],[-70,90],[-40,97],[-10,104]];
test('east lisière treatment only affects the road just beyond the turnout',()=>{
 for(const x of [-84,-77,-41,-35])assert.equal(m07RoadWearMask(x),0);
 assert.equal(m07RoadWearMask(-60),1);
 assert.equal(m07RoadWearMask(-51),1);
 assert.deepEqual(m07RoadFinish(-83,88,0,.92),[.92*.9,.92*.94,.92*.93,1]);
 assert.equal(m07RoadFinish(-60,92,0,.92)[3],1);
 assert.equal(m07RoadFinish(-60,92,1,.92)[3],0);
 assert.ok(m07RoadFinish(-60,92,0,.92)[0]>m07RoadFinish(-60,92,.40,.92)[0]);
 assert.ok(m07GateLane(83).half>2.3);
 assert.ok(gateApronEdges(-84)[0]<82&&gateApronEdges(-84)[1]>82);
});
test('plant exclusion follows the bitumen core without stripping the woody verges',()=>{
 assert.ok(m07LisiereRoadClear(-60,92.33,route,.4));
 assert.ok(m07LisiereRoadClear(-51,94.43,route,.15));
 assert.equal(m07LisiereRoadClear(-60,95.3,route,.4),false);
 assert.equal(m07LisiereRoadClear(-60,89.3,route,.4),false);
 assert.equal(m07LisiereRoadClear(-84,87.6,route,.4),false);
});
test('each tier keeps indexed ground and gate strips within the texture and triangle budgets',()=>{
 const surface=(x,z)=>1.2+Math.sin(x*.15+z*.10)*.34;
 const low=m07EntryStrips(T,route,surface,{low:true}),high=m07EntryStrips(T,route,surface);
 for(const {road,path} of [low,high]){
  assert.equal(road.getAttribute('color').itemSize,4);
  assert.ok(path.index&&road.index);
  assert.ok(road.index.count/3<=2272);
  const pos=road.getAttribute('position');
  for(let i=0;i<pos.count;i++)assert.ok(Math.abs(pos.getY(i)-surface(pos.getX(i),pos.getZ(i)))<.03);
 }
 assert.equal(low.road.index.count/3,1224);
 assert.equal(high.road.index.count/3,2272);
 assert.equal(low.path.index.count/3,1264);
});
