import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {fitWreckToEnvelope,installM01WreckedCar,M01_WRECK,loadWreckAsset} from '../dist/m01-wrecked-car.js';
const dims={length:4.4,width:2,height:1.5};
function car(){
  const g=new T.Group(),m=new T.Mesh(new T.BoxGeometry(3.01,1.74,4.67),new T.MeshStandardMaterial());
  m.position.set(2,1,-3);g.add(m);return g;
}
test('source pinned, same-origin and mobile LOD',()=>{
  assert.equal(M01_WRECK.license,'CC0-1.0');
  assert.match(M01_WRECK.normal,/v1-lod1\.glb$/);
  assert.match(M01_WRECK.low,/v1-lod2\.glb$/);
});
test('import respects authored collider envelope and rests on ground',()=>{
  const g=fitWreckToEnvelope(T,car(),dims),b=new T.Box3().setFromObject(g),s=b.getSize(new T.Vector3());
  assert.ok(Math.abs(b.min.y)<1e-5);
  assert.ok(Math.abs(b.min.x+b.max.x)<1e-5);
  assert.ok(Math.abs(b.min.z+b.max.z)<1e-5);
  assert.ok(s.x<=dims.length+1e-5&&s.z<=dims.width+1e-5&&s.y<=dims.height+1e-5);
  assert.ok(s.x>s.z);
});
test('replacement only hides fallback after successful load',async()=>{
  const parent=new T.Group(),fallback=car();parent.add(fallback);parent.position.set(-91,0,40);
  const ok=await installM01WreckedCar(T,parent,{...dims,low:true,loader:{loadAsync:async url=>{assert.equal(url,M01_WRECK.low);return {scene:car()};}}});
  assert.equal(ok,true);assert.equal(fallback.visible,false);assert.equal(parent.children.length,2);assert.equal(parent.userData.cc0Wreck,'loaded');assert.equal(parent.position.x,-91);
});
test('failed download keeps old car visible',async()=>{
  const parent=new T.Group(),fallback=car();parent.add(fallback);
  const ok=await installM01WreckedCar(T,parent,{...dims,loader:{loadAsync:async()=>({})}});
  assert.equal(ok,false);assert.equal(fallback.visible,true);assert.equal(parent.userData.cc0Wreck,'fallback');
});

test('missing local asset retries only the pinned same-LOD remote',async()=>{
 const seen=[];const result=await loadWreckAsset({loadAsync:async url=>{seen.push(url);if(seen.length===1)throw Error('404');return {scene:car()};}},true);
 assert.ok(result.scene);assert.deepEqual(seen,[M01_WRECK.low,M01_WRECK.remoteLow]);
});
