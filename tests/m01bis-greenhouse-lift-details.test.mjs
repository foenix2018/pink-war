import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {attachGreenhouseLiftDetails,cargoSignal} from '../dist/m01bis-greenhouse-lift.js';
import {greenhouseLiftY,LIFT_DEPTH,LIFT_X,moveStation,stepStation} from '../dist/m01bis-world.js';
const ray=(g,p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far).intersectObject(g,true);
test('landing plates stay beside the entrance while the moving cabin trim leaves the deck usable',()=>{
 const scene=new T.Group(),{cabin,landing,setMotion}=attachGreenhouseLiftDetails(T,scene,{low:true});
 scene.updateMatrixWorld(true);
 assert.ok(landing.children.length<=4&&cabin.children.length<=3);
 for(const x of [115.35,LIFT_X,117.60])for(const y of [.24,1.67,2.18])
  assert.deepEqual(ray(landing,[x,y,-19.85],[0,0,1],2),[]);
 for(const x of [115.26,LIFT_X,117.70]){
  assert.deepEqual(ray(cabin,[x,1.66,-18.48],[0,0,1],2.65),[]);
 }
 const rail=ray(cabin,[LIFT_X,1.12,-16.70],[1,0,0],2.11).find(h=>h.object.name==='Acier du monte-charge');
 assert.ok(rail);
 setMotion(.5,0);assert.equal(landing.userData.signal,'moving');
 setMotion(1,0);assert.equal(landing.userData.signal,'open');
 for(const t of [.5,1]){
  const y=greenhouseLiftY(t);cabin.position.y=y;setMotion(0,t);scene.updateMatrixWorld(true);
  assert.deepEqual(ray(cabin,[LIFT_X,1.12,-16.70],[1,0,0],2.11),[]);
  assert.ok(ray(cabin,[LIFT_X,1.12+y,-16.70],[1,0,0],2.11).length);
  assert.equal(landing.position.y,0);
 }
 assert.equal(cabin.position.y,-LIFT_DEPTH);
 assert.equal(landing.userData.signal,'lowered');
 assert.equal(cargoSignal(0,0),'closed');
});
test('calling, boarding and operating the freight lift retain the original trip conditions',()=>{
 const old=Array(8).fill(true),p={x:119.48,z:-20.3};
 const go=(x,z,gate=false)=>moveStation(p,x-p.x,z-p.z,...old,true,gate);
 go(118.61,-19.35);assert.equal(stepStation(25,p,true),26);
 go(LIFT_X,-19.35);go(LIFT_X,-16.6);assert.ok(p.z<-18.5);
 go(LIFT_X,-16.6,true);assert.equal(stepStation(26,p),27);
 go(115.34,-16.2,true);assert.equal(stepStation(27,p,true),28);
});
