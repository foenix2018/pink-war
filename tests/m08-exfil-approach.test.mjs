import test from 'node:test';
import assert from 'node:assert/strict';
import {AREAS,DOORS,INTERACTIONS,LIFT,buildCollisions} from '../dist/m08-layout.js';
import {partitionJanusDeck,overlapsJanus,JANUS_CANOPY} from '../dist/m08-junctions.js';
import {moveInArena} from '../dist/game-logic.js';
import {segmentBox} from '../dist/world-collision.js';
import {EXFIL_COVER,EXFIL_LANE,EXFIL_PRACTICALS,EXFIL_POSTS,EXFIL_EQUIPMENT,exfilCoverAt,exfilColliders,planExfilDeck,renderExfilApproach} from '../dist/m08-exfil-approach.js';

test('true extension roof continues the old cover and leaves the original elevator deflector clear',()=>{
 const r=EXFIL_COVER,o=JANUS_CANOPY.floor,z=o.z+o.hz;
 assert(Math.abs(z-r.z1)<.001);assert.equal(r.y,o.y);assert.equal(r.depth,o.height);
 const c=exfilColliders()[0];
 for(const [x,z] of [[88,-15],[85,-20],[91,-5.7]]){
  assert.equal(exfilCoverAt(x,z),r.y+r.depth);
  assert(Math.abs(segmentBox({x,z,y:0},{x,z,y:8},c)*8-r.y)<.001);
 }
 assert.equal(exfilCoverAt(88,-4.8),-Infinity);
 for(const l of EXFIL_PRACTICALS.slice(0,-1))assert(exfilCoverAt(l.x,l.z)>l.y);
 assert(EXFIL_POSTS.every(p=>Math.abs(p.x-LIFT.x)>3.2));
 assert(EXFIL_EQUIPMENT.every(p=>Math.abs(p.x-LIFT.x)>4.4));
});
test('new dry-lane plates replace the old spine, keep true gaps and add no floor-step',()=>{
 const old=partitionJanusDeck(AREAS,DOORS),p=planExfilDeck(old.spine);
 assert.equal(p.panels.length,18);
 for(const [i,t] of p.panels.entries()){
  assert(t.x1>=EXFIL_LANE.x1&&t.x2<=EXFIL_LANE.x2&&t.z1>=EXFIL_LANE.z1&&t.z2<=EXFIL_LANE.z2);
  assert(!p.spine.some(r=>overlapsJanus(t,r)));
  assert(!p.panels.slice(i+1).some(r=>overlapsJanus(t,r)));
 }
 const M=new Proxy({},{get:(_,p)=>p}),floor=[];
 assert.deepEqual(renderExfilApproach({M,piece(){},box(){},quad(){},floorRect:(...a)=>floor.push(a),low:true}),{roofBays:5,posts:6,equipment:2,lamps:3});
 assert(floor.every(([m,a,b,c,d,y])=>a<b&&c<d&&y<.021));
});
test('corridor traverses both directions; closed door blocks boarding; opened doors preserve entry',()=>{
 const A=buildCollisions({open:DOORS.map(d=>d.id)}),B=buildCollisions({open:DOORS.filter(d=>d.id!=='ascenseur').map(d=>d.id)});
 for(const offset of [-1.12,0,1.12]){
  const p={x:88+offset,z:-39.25,elevation:0,grounded:true};
  for(let i=0;i<424;i++)moveInArena(p,0,.1,.51,A);
  assert(Math.abs(p.z-3.15)<.041,JSON.stringify(p));
  for(let i=0;i<424;i++)moveInArena(p,0,-.1,.51,A);
  assert(Math.abs(p.z+39.25)<.041,JSON.stringify(p));
  const q={x:p.x,z:-4.3,elevation:0,grounded:true};
  for(let i=0;i<80;i++)moveInArena(q,0,.1,.51,B);
  assert(q.z<-1.71,JSON.stringify(q));
 }
 assert.deepEqual(INTERACTIONS.filter(i=>i.id==='appel').map(i=>[i.x,i.z]),[[84.6,-3.1]]);
});
