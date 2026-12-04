import test from 'node:test';
import assert from 'node:assert/strict';
import {CORE_CROWN_BANDS,m14CrownSection,renderM14CoreCrown} from '../dist/m14-core-crown.js';
test('the original oculus and ring bearings remain exactly where they were',()=>{
 const a=CORE_CROWN_BANDS[0],b=CORE_CROWN_BANDS.at(-1);
 assert.deepEqual(m14CrownSection(1,a).slice(1),[17.6,6.9,5.75]);
 assert.deepEqual(m14CrownSection(1,b).slice(1),[17.6,20.2,17.32]);
 const valleys=[],peaks=[];
 for(let i=0;i<6;i++){
  peaks.push(m14CrownSection(i*Math.PI/3-.24,CORE_CROWN_BANDS[2])[1]);
  valleys.push(m14CrownSection(i*Math.PI/3+Math.PI/6-.24,CORE_CROWN_BANDS[2])[1]);
 }
 assert.ok(Math.max(...valleys)<Math.min(...peaks));
});
test('folds do not cover the oculus or modify the ceiling below its former soffit',()=>{
 const faces=[],point=(a,y,rx,rz)=>[Math.cos(a)*rx,y,Math.sin(a)*rz];
 const r=renderM14CoreCrown({point,quad:(m,...p)=>faces.push(p),segments:48});
 assert.equal(r.lobes,6);assert.equal(r.faces,faces.length);
 assert.ok(faces.flat().every(([x,y,z])=>y>=17.41&&(x/6.9)**2+(z/5.75)**2>.99999));
 assert.ok(faces.length<350);
});
