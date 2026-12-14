import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {IMPACT_PACKETS,sampleCascadeImpact} from '../dist/m07-impact-water.js';
import {createNeriticSurface} from '../dist/neritic-surface.js';
const impact={x:17.78,z:-65.40};
test('two asymmetric water fronts bend, pulse and vanish on the open basin',()=>{
 assert.ok(IMPACT_PACKETS[0].x<0&&IMPACT_PACKETS[1].x>0);
 assert.notEqual(IMPACT_PACKETS[0].speed,IMPACT_PACKETS[1].speed);
 const series=Array.from({length:84},(_,i)=>sampleCascadeImpact(impact.x-.92,impact.z+2.01,i*.054,impact));
 const heights=series.map(a=>a.h);
 assert.ok(Math.max(...heights)-Math.min(...heights)>.18);
 assert.ok(Math.min(...series.map(a=>a.dx))<-.15&&Math.max(...series.map(a=>a.dz))>.25);
 for(const [x,z] of [[17.78,-68],[9,-57],[17.78,-53.7],[29,-63]]){
  const q=sampleCascadeImpact(x,z,8.3,impact);
  assert.ok(Object.values(q).every(v=>Math.abs(v)<.00001),JSON.stringify({x,z,q}));
 }
 assert.notDeepEqual(sampleCascadeImpact(impact.x-2,impact.z+1,3,impact),sampleCascadeImpact(impact.x+2,impact.z+1,3,impact));
});
test('both water renderers accept the local distortion, leaving other lakes untouched',()=>{
 const gl=createNeriticSurface(T,{profile:'woodland',impact,low:true});
 assert.equal(gl.material.defines.NERITIC_IMPACT,1);assert.equal(gl.material.uniforms.impactOrigin.value.y,impact.z);
 assert.ok(gl.material.vertexShader.includes('height+=cascadeImpact(xz,nt).x'));
 assert.ok(gl.material.fragmentShader.includes('ds+=surge.yz'));
 const normal=createNeriticSurface(T,{profile:'reservoir'});
 assert.equal(normal.material.defines.NERITIC_IMPACT,undefined);
 const gpu=createNeriticSurface(T,{profile:'woodland',impact,low:false,webgpu:true});
 assert.ok(gpu.material.userData.neriticNative&&gpu.material.positionNode&&gpu.material.colorNode);
 gpu.update(3.2);assert.equal(gpu.clock.value,3.2);
 for(const fx of [gl,gpu,normal])fx.dispose();
});
