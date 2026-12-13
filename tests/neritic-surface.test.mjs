import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createNeriticSurface,surfaceProfile,sampleWaterField} from '../dist/neritic-surface.js';
import {N16_DRAINAGE as pool,drainageOutline} from '../dist/m16-drainage-plan.js';
import {GUIDES,groundSample} from '../dist/m16-layout.js';

test('le spectre bouge avec des pentes bornées et une version compacte moins coûteuse',()=>{
 const p={...surfaceProfile('lake'),flow:.78};
 const a=sampleWaterField(9.4,-13.1,.24,p),b=sampleWaterField(9.4,-13.1,1.31,p);
 assert.notDeepEqual(a,b);
 const c=sampleWaterField(9.4,-13.1,.24,{...p,low:true});
 assert.notDeepEqual(a,c);
 for(const d of [a,b,c])assert.ok(Object.values(d).every(Number.isFinite)&&Math.abs(d.h)<.4&&Math.hypot(d.dx,d.dz)<.5);
 const eps=1e-5,delta=(sampleWaterField(9.4+eps,-13.1,.24,p).h-sampleWaterField(9.4-eps,-13.1,.24,p).h)/(2*eps);
 assert.ok(Math.abs(delta-a.dx)<1e-6);
});
test('les matériaux WebGL et TSL partagent le temps sans dépendre du terrain',()=>{
 const clock={value:0},gl=createNeriticSurface(T,{clock,puddle:true,opacity:.6,refraction:false});
 const native=createNeriticSurface(T,{webgpu:true,refraction:false});
 const glSurface=createNeriticSurface(T,{clock,opacity:1,profile:'cooling'});
 assert.ok(gl.material.isShaderMaterial);
 assert.ok(native.material.isNodeMaterial);
 assert.equal(gl.material.depthWrite,false);
 assert.equal(glSurface.material.depthWrite,true);
 assert.equal(glSurface.material.transparent,false);
 gl.update(3.21);assert.equal(glSurface.material.uniforms.nt.value,3.21);
 native.update(8.02);assert.equal(native.clock.value,8.02);
 gl.dispose();native.dispose();glSurface.dispose();
});
test('le bassin du niveau 16 est contenu loin du chemin et conserve son niveau d’eau',()=>{
 assert.equal(pool.y,-18);
 assert.ok(groundSample(pool.x,pool.z)<pool.y-3);
 for(const [x,z] of drainageOutline(48))assert.ok(groundSample(x,z)>pool.y+.28,[x,z,groundSample(x,z)].join(','));
 for(const path of GUIDES)for(const {x,z,y} of path){
  assert.ok(Math.hypot(x-pool.x,z-pool.z)>22);
  assert.equal(groundSample(x,z),y);
 }
});
