import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {M01_INFRA,INFRA_FOOTPRINTS,m01InfraPoint} from '../dist/m01bis-civil-infra-plan.js';
import {attachM01CivilInfra} from '../dist/m01bis-civil-infra.js';
import {canOccupy,FIELD_SECTORS,OPENING} from '../dist/m01bis-world.js';
import {CC0_VEHICLES} from '../dist/m01bis-rescue-vehicles.js';

const flags=[true,true,true,true,true,true,true,true,true,true];
const free=(x,z)=>canOccupy(x,z,.29,...flags);
const trace=(a,b,n=25)=>Array.from({length:n+1},(_,i)=>a.map((v,k)=>v+(b[k]-v)*i/n)).every(([x,z])=>free(x,z));
test('the public circulation axes remain open and all new footings have physical collision',()=>{
 for(const a of Object.values(INFRA_FOOTPRINTS))for(const [x,z] of a)assert(!free(x,z),x+','+z);
 for(const [a,b] of [
  [[-.6,22],[-.6,1.8]], [[1.75,-17],[1.75,-35]], [[16.1,-40.2],[61.3,-40.2]],
  [[56,-87.5],[63.2,-85.7]], [[72.6,-96.25],[73.25,-94.55]],
 ])assert(trace(a,b),JSON.stringify({a,b}));
 for(const index of [1,2,3,4,5,8,10,17,19,20,21,25]){
  const {at:[x,z],radius}=OPENING[index];
  const within=[0,.24,.46,.70,.85].some(f=>Array.from({length:16},(_,i)=>i*Math.PI/8).some(a=>free(x+radius*f*Math.cos(a),z+radius*f*Math.sin(a))));
  assert(within,'objective '+index);
 }
 const [x,z,hx,hz]=CC0_VEHICLES.yard.footprint;
 assert(INFRA_FOOTPRINTS.yard.every(([a,b,w,d])=>Math.abs(x-a)>hx+w||Math.abs(z-b)>hz+d),'galerie adjoins, not intersects, the truck');
 for(const [sector,key] of [[8,'street'],[15,'viaduct']]){
  assert(INFRA_FOOTPRINTS[key].every(p=>FIELD_SECTORS[sector].props.includes(p)));
 }
});
test('all four roofs are anchored, tall enough to pass underneath, and stay in four material batches',()=>{
 for(const [key,plan] of Object.entries(M01_INFRA)){
  assert(plan.h-(key==='street'?.21:.35)>2.8);
  const scene=new T.Scene(),group=attachM01CivilInfra(T,scene,key,{low:true});
  assert(group.children.length<=4&&group.children.length>=3);
  assert(group.children.some(m=>m.castShadow&&m.receiveShadow));
  assert(group.children.reduce((sum,m)=>sum+(m.geometry.index?.count??m.geometry.getAttribute('position').count)/3,0)<7000);
  const bounds=new T.Box3().setFromObject(group,true);
  assert(Math.abs(bounds.min.y-plan.y)<.045);assert(bounds.max.y>=plan.h);
  for(const [i,[u,v]] of plan.posts.entries()){
   const [x,z]=m01InfraPoint(plan,u,v),f=INFRA_FOOTPRINTS[key][i];
   assert(Math.abs(f[0]-x)<1e-6&&Math.abs(f[1]-z)<1e-6);
  }
  for(const m of group.children){
   const ps=m.geometry.getAttribute('position'),ns=m.geometry.getAttribute('normal');
   assert.equal(ps.count,ns.count);
   assert(ns.array.every(Number.isFinite));
  }
 }
});
