import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ANNEX_CARE_SOLIDS,ANNEX_CARE_FOOTPRINTS,ANNEX_MONITORS} from '../dist/m01bis-annex-care-plan.js';
import {attachAnnexCare} from '../dist/m01bis-annex-care.js';
import {annexLinoleumPixel} from '../dist/m01bis-annex-wear.js';
import {canOccupy,FIELD_SECTORS,OPENING} from '../dist/m01bis-world.js';

const flags=[true,true,true,true,true,true,true,true,true,true];
const free=(x,z,r=.29)=>canOccupy(x,z,r,...flags);
test('waiting and service furniture is solid while study, combat and exit lanes stay clear',()=>{
 for(const a of ANNEX_CARE_FOOTPRINTS){
  assert(FIELD_SECTORS[10].props.includes(a));
  assert(!free(a[0],a[1]));
 }
 const [x,z]=OPENING[10].at; assert(free(x,z+.20));
 for(let d=-63.66;d<=-51.2;d+=.14)assert(free(28.05,d,.43),d+' on the central axis');
 for(const [x,z] of [[22.80,-60.55],[22.87,-61.32],[31.4,-61.7],[33.25,-57.2]])assert(free(x,z),JSON.stringify([x,z]));
});
test('new medical props stand flush and fit their footprints; monitors stay wall-mounted',()=>{
 const s=new T.Scene(),a=attachAnnexCare(T,s,{low:true});
 let triangles=0,count=0;
 for(const [i,d] of ANNEX_CARE_SOLIDS.entries()){
  const b=new T.Box3().setFromObject(a.root.getObjectByName('Annexe 05 · '+d.id),true),[x,z,w,depth]=ANNEX_CARE_FOOTPRINTS[i];
  assert(b.min.y>=.005&&b.min.y<.065,d.id+' ground');assert(b.min.x>=x-w-.015&&b.max.x<=x+w+.015,d.id);
  assert(b.min.z>=z-depth-.015&&b.max.z<=z+depth+.015,d.id);
 }
 for(const [i,p] of ANNEX_MONITORS.entries()){
  const g=a.root.getObjectByName('Annexe 05 · poste '+(i+1)),b=new T.Box3().setFromObject(g,true);
  assert(g.position.x===p.x);assert(b.min.y>.83&&b.max.y<2.1);
  assert(i===2 ? b.min.x<21.91 : b.max.x>34.09);
 }
 const updates=[];
 a.root.traverse(m=>{if(m.isMesh){triangles+=(m.geometry.index?.count??m.geometry.getAttribute('position').count)/3;count++;if(m.material.emissive.getHex()!==0)updates.push(m.material);}});
 assert(triangles<10500&&count<=24);
 assert.equal(updates.length,4);a.update(true);assert(updates.every(m=>m.emissiveIntensity===.70));
 a.update(false);assert(updates.every(m=>m.emissiveIntensity===.19));
});
test('rolled flooring uses one seam direction and matches across material periods',()=>{
 for(const [x,y] of [[11,10],[30,43],[127,14],[1,101]])assert.deepEqual(annexLinoleumPixel(x,y),annexLinoleumPixel(x+192,y+192));
 for(const y of [0,48,96,144])assert(Math.abs(annexLinoleumPixel(27,y)[0]-annexLinoleumPixel(27,y+1)[0])<20);
});
