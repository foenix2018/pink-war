import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {cascadeEddyPose,cascadeImpactPose,attachCascadeEddies} from '../dist/m07-cascade-eddies.js';
import {POOL,CLIFF_Z,riverX,terrainHeight,waterY} from '../dist/foret.js';
test('foam advances into the basin, recirculates on each side and fades before recycling',()=>{
 for(let i=0;i<24;i++)for(let n=0;n<100;n++){
  const p=cascadeEddyPose(i,24,n*.1,false,17,-65.4);
  assert.ok(Math.abs(p.x-17)<6.6&&p.z>-64.7&&p.z<-58&&p.scale>=.42);
  assert.ok((p.x>17)===(i%2===1));
  assert.ok(p.alpha>=0&&p.alpha<.76);
 }
 const a=cascadeEddyPose(0,13,.4,false,17,-65.4),b=cascadeEddyPose(0,13,.9,false,17,-65.4);
 assert.ok(b.z>a.z);
 assert.ok(Math.abs(cascadeEddyPose(0,13,0,false,17,-65.4).alpha)<1e-8);
});
test('four nearby strike patches stay attached to the nappe and respect reduced motion',()=>{
 for(let i=0;i<4;i++){
  const p=cascadeImpactPose(i,13,false,17,-65.4);
  assert.ok(Math.abs(p.x-17)<4.1&&p.z>-65.2&&p.z<-64.4&&p.length>1.5);
  assert.deepEqual(cascadeImpactPose(i,2,true,17,-65.4),cascadeImpactPose(i,7,true,17,-65.4));
 }
 assert.deepEqual(cascadeEddyPose(2,8,2,true,17,-65.4),cascadeEddyPose(2,8,7,true,17,-65.4));
});
test('surface foam conforms to the real water, is transparent over dry rocks and costs one draw',()=>{
 const scene=new T.Scene(),x=(POOL.x+riverX(CLIFF_Z-6))*.5,z=CLIFF_Z+.60,water=(_x,z)=>waterY(Math.max(z,CLIFF_Z));
 const fx=attachCascadeEddies(T,scene,{x,z,y:water(x,z),low:true,water,terrain:terrainHeight});
 fx.update(9,{x:26,z:-61});assert.ok(fx.mesh.visible);
 const {geometry:g}=fx.mesh,p=g.attributes.position,c=g.attributes.color;
 assert.equal(fx.stats().drawCalls,1);assert.ok(fx.stats().triangles<350);
 assert.equal(p.count,272);
 const alpha=[];
 for(let i=0;i<p.count;i++){
  const h=water(p.getX(i),p.getZ(i));
  assert.ok(Math.abs(p.getY(i)-h-.018)<.00001);
  if(h-terrainHeight(p.getX(i),p.getZ(i))<=.016)assert.ok(c.getW(i)<.006);
  alpha.push(c.getW(i));
 }
 assert.ok(alpha.some(a=>a>.65)&&alpha.some(a=>a<.025));
 const last=p.array.slice();fx.update(9.25,{x:26,z:-61});
 assert.notDeepEqual(p.array,last);
 fx.update(10,{x:120,z:-61});assert.equal(fx.mesh.visible,false);
 fx.dispose();assert.equal(scene.children.length,0);
 const dry=attachCascadeEddies(T,scene,{x,z,y:0,low:true,water:()=>0,terrain:()=>.13});
 dry.update(9,{x:26,z:-61});
 assert.ok(dry.mesh.geometry.attributes.color.array.filter((_,i)=>i%4===3).every(a=>a===0));
 dry.dispose();
});
