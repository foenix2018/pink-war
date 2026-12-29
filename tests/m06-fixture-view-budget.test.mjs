import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createM06FixtureViewBudget} from '../dist/m06-fixture-view-budget.js';
function setup(){
 const root=new T.Group(),g=new T.BoxGeometry(1,1,1,8,8,8),m=new T.MeshStandardMaterial(),lamp=new T.InstancedMesh(g,new T.MeshBasicMaterial(),136),body=new T.InstancedMesh(g,m,136);
 lamp.name='Luminaires / highbay';body.name='Luminaire / highbay / carter Blender';body.userData.noWorldShadow=true;root.add(lamp);lamp.add(body);body.instanceMatrix=lamp.instanceMatrix;
 const neonGroup=new T.Group();neonGroup.name='Luminaires / tubes néon';root.add(neonGroup);const brackets=new T.InstancedMesh(g,m,260);brackets.name='Néon / colliers';brackets.userData.noWorldShadow=true;neonGroup.add(brackets);
 const movable=neonGroup.clone();const slide=new T.Group();root.add(slide);slide.add(movable);
 const matrix=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),scale=new T.Vector3();
 for(const o of [lamp,brackets]){
  for(let i=0;i<o.count;i++){p.set((i%13-6)*9,5+(i%7),((i/13)|0)*8-70);q.setFromAxisAngle(new T.Vector3(0,1,0),i*.4);scale.set(1+.1*(i%3),.25,1.3);o.setMatrixAt(i,matrix.compose(p,q,scale));if(o===lamp)o.setColorAt(i,new T.Color(i%3===0?0:0xffe6be));}
  o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();
 }
 body.computeBoundingSphere();root.updateMatrixWorld(true);
 const camera=new T.PerspectiveCamera(70,852/393,.06,200);
 return {root,g,lamp,body,brackets,slide,camera,original:lamp.instanceMatrix.array.slice(),colors:lamp.instanceColor.array.slice(),bracketOriginal:brackets.instanceMatrix.array.slice()};
}
test('exact exclusion and no visible omissions for 96 camera poses, unchanged emitter colors and indices',()=>{
 const {root,g,lamp,body,brackets,camera,original,colors,bracketOriginal,slide}=setup(),c=createM06FixtureViewBudget(T,root),m=new T.Matrix4(),s=new T.Sphere(),f=new T.Frustum();
 assert.equal(c.stats().batches,2);
 for(let i=0;i<96;i++){
  camera.aspect=i%2?393/852:852/393;camera.updateProjectionMatrix();camera.position.set(Math.sin(i*.25)*30,3+(i%9),Math.cos(i*.2)*40);camera.rotation.set(Math.sin(i*.18)*.9,i*.26,0);camera.updateMatrixWorld(true);
  c.update(camera);f.setFromProjectionMatrix(m.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  for(const [o,a] of [[body,original],[brackets,bracketOriginal]]){const actual=[];for(let j=0;j<a.length/16;j++)if(f.intersectsSphere(s.copy(g.boundingSphere).applyMatrix4(m.fromArray(a,j*16)).applyMatrix4(o.matrixWorld)))actual.push(...a.slice(j*16,j*16+16));assert.deepEqual([...o.instanceMatrix.array.slice(0,o.count*16)],actual);}
  assert.deepEqual(lamp.instanceMatrix.array,original);assert.deepEqual(lamp.instanceColor.array,colors);assert.equal(lamp.count,136);assert.equal(slide.children[0].children[0].count,260);
 }
 assert.ok(c.stats().visible<c.stats().instances);
 c.update(camera,false);assert.equal(body.instanceMatrix,lamp.instanceMatrix);assert.deepEqual(brackets.instanceMatrix.array,bracketOriginal);assert.equal(body.count,136);assert.equal(brackets.count,260);
});
test('idle camera avoids buffer uploads; immediate orientation change and aspect change retest; restored original matrix identity',()=>{
 const {root,lamp,body,brackets,camera}=setup(),original=brackets.instanceMatrix,c=createM06FixtureViewBudget(T,root);
 c.update(camera);const ver=body.instanceMatrix.version,stats=c.stats();for(let i=0;i<20;i++)c.update(camera);
 assert.equal(body.instanceMatrix.version,ver);assert.equal(c.stats().updates,stats.updates);
 camera.rotation.y=.001;c.update(camera);assert.equal(c.stats().updates,stats.updates+1);
 camera.aspect=.75;camera.updateProjectionMatrix();c.update(camera);assert.equal(c.stats().updates,stats.updates+2);
 c.restore();assert.equal(body.instanceMatrix,lamp.instanceMatrix);assert.equal(brackets.instanceMatrix,original);c.update(camera);assert.ok(body.count<136);
});
test('source matrix or world change abandons compaction with original matrices',()=>{
 const {root,lamp,body,brackets,camera,bracketOriginal}=setup(),c=createM06FixtureViewBudget(T,root);c.update(camera);
 lamp.setMatrixAt(0,new T.Matrix4().makeTranslation(3,4,5));lamp.instanceMatrix.needsUpdate=true;brackets.parent.position.x=2;c.update(camera);
 assert.equal(body.instanceMatrix,lamp.instanceMatrix);assert.equal(body.count,136);assert.equal(brackets.count,260);assert.deepEqual(brackets.instanceMatrix.array,bracketOriginal);
 camera.rotation.y=.9;c.update(camera);assert.equal(body.count,136);assert.equal(brackets.count,260);
});
test('transparent, custom shader, unmarked and moving fittings excluded',()=>{
 const {root,body,brackets,camera}=setup();body.material=body.material.clone();body.material.transparent=true;brackets.material=brackets.material.clone();brackets.material.onBeforeCompile=()=>{};
 const c=createM06FixtureViewBudget(T,root);c.update(camera);assert.equal(c.stats().batches,0);
});
test('only verified static transformer and rack instances, not moving or unmarked equipment',()=>{
 const {root,camera}=setup(),g=new T.BoxGeometry(1,1,1,12,12,12);g.userData.webgpuShape='blender';
 const group=new T.Group();group.name='Blender / transformer';root.add(group);
 const model=new T.InstancedMesh(g,new T.MeshStandardMaterial(),4);model.name='Blender / transformer / porcelain';group.add(model);
 for(let i=0;i<4;i++)model.setMatrixAt(i,new T.Matrix4().makeTranslation(0,0,i===0?-10:40+i));
 const copy=group.clone(),unrelated=group.clone();unrelated.name='Blender / other';root.add(unrelated);const move=new T.Group();root.add(move);move.add(copy);
 const c=createM06FixtureViewBudget(T,root);assert.equal(c.stats().batches,3);c.update(camera);assert.equal(model.count,1);assert.equal(copy.children[0].count,4);assert.equal(unrelated.children[0].count,4);
 c.restore();assert.equal(model.count,4);
});
test('standard distance-faded receiver shader remains eligible; unknown vertex hooks do not',async()=>{
 const {installShadowReach,hasOnlyStandardGLShadowCallback}=await import('../dist/shadow-reach.js');
 const {root,body,brackets,camera}=setup();brackets.material=brackets.material.clone();brackets.material.onBeforeCompile=()=>{};
 const renderer={isWebGLRenderer:true,renderBufferDirect(){},render(){}};installShadowReach(renderer);renderer.renderBufferDirect(null,null,body.geometry,body.material);renderer.renderBufferDirect(null,null,brackets.geometry,brackets.material);
 assert.equal(hasOnlyStandardGLShadowCallback(body.material),true);assert.equal(hasOnlyStandardGLShadowCallback(brackets.material),false);
 const c=createM06FixtureViewBudget(T,root);c.update(camera);assert.equal(c.stats().batches,1);assert.ok(body.count<136);
});
test('a later material replacement or shader update restores the full original buffer',()=>{
 const {root,body,lamp,brackets,camera}=setup(),c=createM06FixtureViewBudget(T,root);c.update(camera);
 body.material=body.material.clone();brackets.material.onBeforeCompile=()=>{};c.update(camera);
 assert.equal(body.instanceMatrix,lamp.instanceMatrix);assert.equal(body.count,136);assert.equal(brackets.count,260);
});
