import test from 'node:test';
import assert from 'node:assert/strict';
import {DOORS,LIFT,INTERACTIONS,FLOORS} from '../dist/m08-layout.js';
import {EXFIL_LANE,EXFIL_EQUIPMENT,renderExfilApproach} from '../dist/m08-exfil-approach.js';
import {planExfilLanding,renderExfilLanding,EXFIL_LANDING_LIGHTS} from '../dist/m08-exfil-hd.js';
import {renderJanusThresholds} from '../dist/m08-junctions.js';
const M=new Proxy({},{get:(_,key)=>key});
const d=DOORS.find(o=>o.id==='ascenseur');
test('the new frame leaves the lift swept volume, indicator and reader unoccluded',()=>{
 const plan=planExfilLanding(LIFT);
 const pieces=[];renderExfilLanding({LIFT,M,piece:(...x)=>pieces.push(x),floorRect(){},low:false});
 const reader=INTERACTIONS.find(i=>i.id==='appel');
 for(const [m,x,y,z,w] of pieces){
  if(Math.abs(x-d.centre)-w/2<d.width/2)assert(y>=d.height+.22,m);
  assert(Math.abs(x-reader.x)-w/2>.23||y>1.8,m);
 }
 assert.equal(plan.lintel.y,4.3);
 for(const l of EXFIL_LANDING_LIGHTS){
  const source=pieces.find(([m,x,y,z,w,h,depth])=>m==='warmOpal'&&x===l.x&&l.y>y&&l.y<y+h&&Math.abs(z-depth/2-l.z)<.025);
  assert(source);assert(l.aim[1]<l.y&&l.aim[2]<l.z);
 }
});
test('landing plates meet the access lane and the drains and plates have bounded height',()=>{
 const plan=planExfilLanding(LIFT);
 assert.equal(plan.sill.z1,EXFIL_LANE.z2);
 for(const p of plan.sumps)assert(p.x+p.w/2<EXFIL_LANE.x1||p.x-p.w/2>EXFIL_LANE.x2);
 const run=low=>{
  const rows=[];const stats=renderExfilLanding({LIFT,M,piece(){},floorRect:(...a)=>rows.push(a),low});
  assert.deepEqual(stats,{jambs:2,practicals:2,thresholdPlates:3,drains:2});
  assert(rows.every(([,x1,x2,z1,z2,y])=>x1<x2&&z1<z2&&y<=.02));return rows.length;
 };
 assert(run(true)<run(false));
});
test('the refinished cabinets keep all controls and trim inside the original safe side footprints',()=>{
 const pieces=[];renderExfilApproach({M,piece:(...x)=>pieces.push(x),box(){},quad(){},floorRect(){},low:false});
 for(const p of EXFIL_EQUIPMENT){
  const detail=pieces.filter(([,x,y,z])=>Math.abs(p.x-x)<p.w*.5&&Math.abs(p.z-z)<p.d*.65&&y<2.1);
  assert(detail.length>=18);
  for(const [m,x,y,z,w,h,d] of detail){
   assert(Math.abs(x-p.x)+w/2<=p.w*.5+.03,m);assert(Math.abs(z-p.z)+d/2<=p.d*.5+.032,m);assert(y>=0&&y+h<=p.h+.001,m);
  }
  assert(p.x+p.w*.5<EXFIL_LANE.x1||p.x-p.w*.5>EXFIL_LANE.x2);
 }
});

test('the legacy cross-drain and track finish are removed when the new landing is present',()=>{
 const liftPaint=customLiftLanding=>{
  const rows=[];renderJanusThresholds({doors:DOORS,FLOORS,M,piece(){},floorRect:(...a)=>rows.push(a),low:false,customLiftLanding});
  return rows.filter(([,a,b,c,e])=>a>=85.2&&b<=90.8&&c>-2.4&&e<-.99);
 };
 assert(liftPaint(false).length>20);assert.equal(liftPaint(true).length,0);
});
