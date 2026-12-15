import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {JANUS_CANOPY} from '../dist/m08-junctions.js';
import {SERVICE_SHEDS,paintJanusDepth} from '../dist/m08-janus-depth.js';
import {buildCollisions,DOORS} from '../dist/m08-layout.js';
import {EXFIL_COVER,EXFIL_PRACTICALS} from '../dist/m08-exfil-approach.js';
import {EAST_SERVICE_SHED_IDS,EAST_CEILING_LIMITS,planEastCeiling,planEastCables,renderEastDropCeiling,renderEastServiceShed,renderEastHardstanding} from '../dist/m08-east-corridor.js';
test('the ceiling cassettes fit under the existing cover and leave central lamps uncovered',()=>{
 const p=planEastCeiling(),{y,z1,z2}=EAST_CEILING_LIMITS;
 assert.equal(p.cassettes.length,22);
 assert(p.vents.length>=5);
 assert(z1>=JANUS_CANOPY.floor.z-JANUS_CANOPY.floor.hz&&z2<=EXFIL_COVER.z2&&y>3.5&&y<EXFIL_COVER.y);
 for(const l of EXFIL_PRACTICALS.slice(0,3))assert(p.cassettes.every(t=>l.x-1.42>t.x2||l.x+1.42<t.x1));
 for(const t of planEastCables(true)){
  assert(t.points.every(([x,y0,z])=>x>84.2&&x<91.8&&y0>=1.34&&z>=z1&&z<=z2));
  if(t.kind==='run')assert(t.points.every(([x,y])=>Math.abs(x-88)>1.55&&y>3.22));
 }
});
test('lightweight curved conduits are two indexed batches for both quality profiles',()=>{
 const M=new Proxy({},{get:(_,p)=>new T.MeshStandardMaterial({name:p})});
 let prev=0;
 for(const low of [true,false]){
  const objects=[];
  const meta=renderEastDropCeiling({T,M,add:o=>objects.push(o),piece(){},quad(){},low});
  assert.equal(objects.length,2);assert.equal(meta.draws,2);assert(meta.triangles<16000&&meta.triangles>prev);
  for(const o of objects){
   const b=o.geometry;assert(Number.isFinite(b.boundingSphere.radius));
   assert(b.index.array.every(v=>v<b.attributes.position.count));
   b.dispose();
  }
  prev=meta.triangles;
 }
});
test('the view uses three real authored exterior footprints, with details outside the map',()=>{
 const M=new Proxy({},{get:(_,p)=>p}),sheds=SERVICE_SHEDS.filter(s=>EAST_SERVICE_SHED_IDS.includes(s.x+':'+s.z));
 assert.equal(sheds.length,3);
 for(const s of sheds){
  const blocks=[],details=[];
  renderEastServiceShed(M,s,(...v)=>blocks.push(v),()=>{},(...p)=>details.push(p),true);
  if(s.x!==132)assert.deepEqual(blocks[0].slice(1,7),[s.x-s.halfX,s.x+s.halfX,-.21,s.height,s.z-s.halfZ,s.z+s.halfZ]);
  for(const [,x,,z,w,,d] of details)assert(x-w/2>109&&Number.isFinite(z+d));
  assert(details.some(p=>p[0]==='eastGlassBlue'));assert(details.some(p=>p[0]==='eastGlassWarm'));
 }
});

test('the actual stage opts into three enhanced facades without increasing the rest of the city batches',()=>{
 const M=new Proxy({},{get:(_,p)=>p}),obstacles=buildCollisions({open:DOORS.map(d=>d.id)});
 for(const low of [true,false]){
  const m=new Set(),draw=(material)=>m.add(material);
  const a=paintJanusDepth({low,obstacles,M,box:draw,quad:draw,piece:draw,floorRect:draw,enhanceEast:true});
  assert.equal(a.eastFacades,3);assert.equal(a.sheds,SERVICE_SHEDS.length);
  assert(m.size<=23);assert([...m].filter(x=>x.startsWith('east')).length<=9);
 }
});
test('the outside roadway and yards meet the existing map edge without double terrain faces',()=>{
 const M=new Proxy({},{get:(_,p)=>p}),floors=[];
 const count=renderEastHardstanding(M,(m,x1,x2,z1,z2,y)=>floors.push({m,x1,x2,z1,z2,y}),()=>{});
 assert.equal(count,3);
 assert(floors.every(q=>q.x1>=98));
 const base=floors.filter(q=>['eastYard','eastRoad','eastWalk'].includes(q.m));
 for(const [i,t] of base.entries())assert(!base.slice(i+1).some(q=>t.x1<q.x2&&t.x2>q.x1&&t.z1<q.z2&&t.z2>q.z1));
});
