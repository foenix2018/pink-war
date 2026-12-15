import test from 'node:test';
import assert from 'node:assert/strict';
import {FLOORS,DOORS,INTERACTIONS,createTraversal,buildCollisions} from '../dist/m08-layout.js';
import {moveInArena} from '../dist/game-logic.js';
import {RELAY_CABINETS,RELAY_RAMP_BEACONS,RELAY_BASE_LIGHTS,rampRelayHeight,relayCabinetColliders,planRelayDeck,renderRelayApproach} from '../dist/m08-relay-approach.js';

test('roof deck is replaced by varied steel plates with true seams and no extra floor',()=>{
 const f=FLOORS.find(f=>f.id==='toit'),d=planRelayDeck(f);
 assert.equal(d.length,24);
 const area=d.reduce((s,t)=>s+(t.x2-t.x1)*(t.z2-t.z1),0);
 assert(area<391&&area>386);
 for(const [i,t] of d.entries()){
  assert(t.x1>=80&&t.x2<=97&&t.z1>=-97&&t.z2<=-74);
  assert(!d.slice(i+1).some(q=>t.x1<q.x2&&t.x2>q.x1&&t.z1<q.z2&&t.z2>q.z1));
 }
});
test('twelve lenses follow the authored ramp and stay outside its central circulation',()=>{
 const T=createTraversal(),M=new Proxy({},{get:(_,p)=>p}),pieces=[];
 const r=renderRelayApproach({M,piece:(...v)=>pieces.push(v),floorRect(){},low:true});
 assert.deepEqual(r,{beacons:12,cabinets:2,serviceLights:5});
 for(const z of RELAY_RAMP_BEACONS){
  assert(Math.abs(T.height(87,z)-rampRelayHeight(z))<.001);
  const lens=pieces.filter(p=>p[0]==='coolOpal'&&p[3]===z);
  assert.equal(lens.length,2);
  assert(lens.every(([m,x,y])=>Math.abs(x-87)>2.6&&y>rampRelayHeight(z)));
 }
 assert(RELAY_BASE_LIGHTS.every(l=>l.range<=12&&l.aim[1]<l.y));
});
test('approach, climb and return remain clear; transmission and journal are kept',()=>{
 const T=createTraversal(),C=buildCollisions({open:DOORS.map(d=>d.id)});
 for(const offset of [-1.10,0,1.10]){
  const p={x:87+offset,z:-53.9,elevation:0,grounded:true};
  for(let i=0;i<286;i++){moveInArena(p,0,-.10,.51,C);p.elevation=T.height(p.x,p.z);}
  assert(Math.abs(p.z+82.5)<.055&&p.elevation===6,JSON.stringify(p));
  for(let i=0;i<286;i++){moveInArena(p,0,.10,.51,C);p.elevation=T.height(p.x,p.z);}
  assert(Math.abs(p.z+53.9)<.055&&p.elevation===0);
 }
 const boxes=relayCabinetColliders();
 assert.equal(RELAY_CABINETS.length,2);
 for(const c of boxes)assert(c.x-c.hx>94.65&&c.x+c.hx<97&&c.z-c.hz>-97&&c.z+c.hz<-74);
 assert.deepEqual(INTERACTIONS.filter(x=>['transmission','doc-ordre'].includes(x.id)).map(x=>[x.x,x.y,x.z]),[[88,6,-82],[84,6,-90]]);
});
