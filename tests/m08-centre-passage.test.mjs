import test from 'node:test';
import assert from 'node:assert/strict';
import {AREAS,DOORS,buildCollisions} from '../dist/m08-layout.js';
import {segmentBox} from '../dist/world-collision.js';
import {moveInArena} from '../dist/game-logic.js';
import {JANUS_SAS_SHELL,janusSasRainShelter,centrePassageLights,janusCabinetServiceRuns,renderJanusCentrePassage,avoidsJanusVents} from '../dist/m08-centre-passage.js';
const clear=buildCollisions({open:['sas']}),closed=buildCollisions();
const sas=DOORS.find(d=>d.id==='sas'),plans=janusCabinetServiceRuns(clear);
test('sas retains its original locked door and three walkable offsets in both directions',()=>{
 for(const z of [18.12,20,21.91]){
  assert(closed.some(x=>x.door==='sas'&&segmentBox({x:-10,z,y:1.55},{x:0,z,y:1.55},x)!==null));
  for(const s of [-1,1]){
   const p={x:-5-s*5,z,grounded:true,elevation:0};
   for(let i=0;i<100;i++)moveInArena(p,s*.10,0,.54,clear);
   assert(Math.abs(p.x-(-5+s*5))<.035,JSON.stringify(p));
  }
 }
 assert.equal(sas.width,6);
});
test('both wings block rain and have grounded supports outside the door leaves',()=>{
 const wings=clear.filter(x=>x.kind==='sas-atelier-toiture');
 assert.equal(wings.length,2);
 for(const b of wings){
  assert(segmentBox({x:b.x,z:20,y:8},{x:b.x,z:20,y:4},b)!==null);
  assert.equal(janusSasRainShelter(b.x,20),JANUS_SAS_SHELL.top);
 }
 assert.equal(janusSasRainShelter(-15,20),-Infinity);
 for(const b of clear.filter(o=>o.kind==='sas-atelier-appui')){
  assert(Math.abs(b.z-20)-b.hz>=3);
  assert.equal(b.y,0);
 }
});
test('core finishes keep vents and circulation unobstructed and mount all work lights',()=>{
 assert.equal(plans.length,8);
 assert(plans.every(p=>Math.abs(Math.hypot(p.a[0]-20,p.a[1])-5.05)<.00001&&p.pitch>0));
 const M=new Proxy({},{get:(_,p)=>p}),P=[],Q=[],F=[];
 const count=renderJanusCentrePassage({M,obstacles:clear,piece:(...v)=>P.push(v),box:()=>{},quad:(...v)=>Q.push(v),floorRect:(...v)=>F.push(v),low:false});
 assert.equal(count.serviceRuns,8);assert(count.sectors>15&&count.sectors<28);
 for(const [m,a,u,v] of Q){
  const px=[a[0],a[0]+u[0],a[0]+v[0]],pz=[a[2],a[2]+u[2],a[2]+v[2]];
  assert(avoidsJanusVents({x1:Math.min(...px),x2:Math.max(...px),z1:Math.min(...pz),z2:Math.max(...pz)}));
  assert(u[2]*v[0]-u[0]*v[2]>0);
 }
 assert(F.every(x=>x.at(-1)<=.025));
 const centre=AREAS.find(a=>a.id==='centre');
 for(const l of centrePassageLights()){
  assert(l.aim[1]<l.y&&P.some(([m,x,y,z])=>m==='coolOpal'&&Math.hypot(x-l.x,y-l.y,z-l.z)<.061));
  if(l.y>6)assert((l.z-centre.z1)%12<10);
 }
});
