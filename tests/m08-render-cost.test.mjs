import test from 'node:test';
import assert from 'node:assert/strict';
import {AREAS,DOORS,buildCollisions} from '../dist/m08-layout.js';
import {janusRainShelterAt} from '../dist/m08-junctions.js';
import {janusLogisticsRain} from '../dist/m08-logistics-pass.js';
import {janusSasRainShelter} from '../dist/m08-centre-passage.js';
import {supervisionRoomShelter} from '../dist/m08-supervision-room.js';
import {commandShelterAt} from '../dist/m08-command-chamber.js';
import {exfilCoverAt} from '../dist/m08-exfil-approach.js';
import {makeJanusRainQuery,partitionJanusPieces,makeJanusLightRank,janusRackClusters,archiveRackVisible} from '../dist/m08-render-cost.js';

test('spatial rain lookup agrees with every original roof and its boundary openings',()=>{
 const roofs=AREAS.filter(a=>a.roof),q=makeJanusRainQuery(AREAS);
 const match=(x,z)=>assert.equal(q.lookup(x,z),Math.max(janusRainShelterAt(roofs,x,z),janusLogisticsRain(x,z),
  janusSasRainShelter(x,z),supervisionRoomShelter(x,z),commandShelterAt(x,z),exfilCoverAt(x,z)),[x,z]);
 let seed=976311;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<38_000;i++)match(random()*255-128,random()*255-128);
 for(const a of roofs)for(let z=a.z1;z<=a.z2;z+=.25)for(const d of [0,.0001,.001,-.0001])
  match(a.x1+.1,z+d);
 assert(q.stats().maxCandidates<=5);
});

test('static grouping only subdivides expensive opaque groups and retains every piece',()=>{
 const sample=Array.from({length:400},(_,i)=>[-100+(i%20)*10,0,-100+(i/20|0)*10,1,1,1,0]);
 const spans=partitionJanusPieces(sample,108,{low:true});
 assert(spans.length>1&&spans.length<=9);
 assert.equal(new Set(spans.flat()).size,sample.length);
 assert.deepEqual(spans.flat().map(a=>sample.indexOf(a)).sort((a,b)=>a-b),sample.map((_,i)=>i));
 assert.deepEqual(partitionJanusPieces(sample,108,{low:true,transparent:true}),[sample]);
 assert.deepEqual(partitionJanusPieces(sample.slice(0,20),12,{low:true}),[sample.slice(0,20)]);
});

test('static light ranking preserves intensity-weighted order and does not flicker at a fixed camera',()=>{
 const list=Array.from({length:60},(_,i)=>({x:i-30,y:3+(i%6),z:(i%7)*3,range:8+(i%6),intensity:12+(i%6)*12,area:i%2?'centre':'galerie'}));
 const eye={x:-3,y:1.55,z:8},zone='centre',rank=makeJanusLightRank(3);
 const old=list.map(s=>{const d=Math.hypot(s.x-eye.x,s.y-eye.y,s.z-eye.z);
  return {s,d:d/Math.sqrt(s.intensity/10)*(s.area===zone?1:1.31),near:d<s.range+4};
 }).filter(x=>x.near&&x.d<28).sort((a,b)=>a.d-b.d).slice(0,3).map(v=>v.s);
 const a=rank.update(list,zone,eye,.016);
 assert.deepEqual(a,old);
 assert.equal(rank.update(list,zone,eye,.016),a);
 assert.notEqual(rank.update(list,zone,{...eye,x:16},.016),a);
});

test('archive cabinets are retained inside and through either real opening, but culled from closed neighboring rooms',()=>{
 const racks=buildCollisions({open:DOORS.map(d=>d.id)}).filter(o=>o.kind==='rack');
 const packs=janusRackClusters(racks);
 assert.equal(packs.length,4);assert.equal(packs.flatMap(c=>c.list).length,12);
 const shutter={south:false,east:false},bothOpen={south:true,east:true};
 for(const c of packs){
  assert(archiveRackVisible({x:-70,y:1.6,z:-68},c.bounds,shutter));
  assert(archiveRackVisible({x:15,y:9.5,z:22},c.bounds,shutter));
  assert(!archiveRackVisible({x:15,y:1.6,z:22},c.bounds,shutter));
 }
 assert(packs.some(c=>archiveRackVisible({x:-70,y:1.6,z:-20},c.bounds,bothOpen)));
 assert(packs.some(c=>archiveRackVisible({x:-22,y:1.6,z:-48},c.bounds,bothOpen)));
 assert(packs.some(c=>!archiveRackVisible({x:31,y:1.6,z:69},c.bounds,bothOpen)));
});
