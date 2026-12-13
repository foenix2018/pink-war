import test from 'node:test';
import assert from 'node:assert/strict';
import {HANGAR_PORTAL as P,HANGAR_DRONE_VIEWS,paintHangarEnvelope} from '../dist/m16-hangar-envelope.js';
import {EVAC_HANGAR as H,evacColliders} from '../dist/m16-evac-plan.js';
import {groundSample} from '../dist/m16-layout.js';
const solids=[],lights=[],rails=[];
const stats=paintHangarEnvelope({box:(...a)=>solids.push(a),beam:(...a)=>rails.push(a),round:(...a)=>rails.push(a),light:(...a)=>lights.push(a)});
test('les piédroits ne rognent pas la baie, et le linteau reste au-dessus du passage',()=>{
 const hit=([x,y,z,w,h,d],xx,yy,zz)=>Math.abs(x-xx)<w*.5&&Math.abs(y-yy)<h*.5&&Math.abs(z-zz)<d*.5;
 for(let z=P.minZ+.08;z<P.maxZ-.08;z+=.17){
  for(const x of [151.55,152.2,152.93,H.entryX,156.1,161.0]){
   for(const y of [12.26,13,14.4])assert.ok(!solids.some(b=>hit(b,x,y,z)),[x,y,z].join(','));
  }
 }
 assert.equal(stats.jambs,2);
 assert.ok(P.minHead>=17.24&&P.roof>H.roof);
 assert.ok(evacColliders().some(v=>v.id==='m16-evac-hangar-linteau'));
});
test('les six lumières sont logées dans leur auvent, sans suspension isolée',()=>{
 assert.equal(lights.length,6);assert.equal(stats.canopyLights,6);
 for(const [x,y,z] of lights){
  const element=solids.find(o=>o[6]==='hangarAmber'&&Math.abs(o[2]-z)<.05&&o[1]>y&&o[1]-y<.3);
  assert.ok(element);
  assert.ok(solids.some(o=>o[6]==='hangarFrame'&&Math.abs(o[2]-z)<.05&&o[1]-element[1]<.3&&o[1]>element[1]));
  assert.ok(Math.abs(P.x-x)<1 && z>P.minZ && z<P.maxZ);
 }
 assert.equal(stats.roofServices,3);
});
test('les vues du hangar restent au-dessus de la piste et s’orientent vers la façade',()=>{
 assert.ok(HANGAR_DRONE_VIEWS.every(([,p,q])=>p[1]-groundSample(p[0],p[2])>1.3&&p[0]<q[0]&&q[0]>=151));
});
