import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '/tmp/pw126final/dist/vendor/three.webgpu.min.js';
import {createM07IPhoneHorizon,m07UseIPhoneHorizon} from '../dist/m07-iphone-horizon.js';

function setup(){
 const g=new T.BoxGeometry(2,10,3);g.translate(0,5,0);g.computeBoundingSphere();
 const m=new T.InstancedMesh(g,new T.MeshBasicMaterial(),160);
 for(let i=0;i<m.count;i++){
  const a=i/160*2*Math.PI,rot=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a),
    p=new T.Vector3(Math.cos(a)*125,3,Math.sin(a)*125),s=.4+2*(i%11)/11;
  m.setMatrixAt(i,new T.Matrix4().compose(p,rot,new T.Vector3(s,s,s)));
  m.setColorAt(i,new T.Color(i/160,.5,.75));
 }
 const camera=new T.PerspectiveCamera(70,852/393,.06,3600);camera.position.set(-15,4,0);camera.lookAt(-15,4,-125);
 return {m,g,camera,matrices:m.instanceMatrix.array.slice(), colors:m.instanceColor.array.slice(),cull:createM07IPhoneHorizon(T,[m])};
}
const nativeFrustum=c=>{
 c.updateMatrixWorld(true);
 return new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse));
};
test('S’applique exclusivement aux iPhone/iPod iOS, pas aux autres appareils',()=>{
 assert.ok(m07UseIPhoneHorizon({ios:true,phone:true},'Mozilla (iPhone; CPU iPhone OS 18_5 like Mac OS X)'));
 for(const [profile,ua] of [[{ios:true,phone:true},'iPad'],[{ios:true,phone:true},'Macintosh'],[{phone:true},'Android Mobile'],[{headset:true,ios:true,phone:true},'iPhone']])
  assert.equal(m07UseIPhoneHorizon(profile,ua),false);
});
test('Sur 96 cadrages portrait/paysage, rotations et zooms, aucun arbre visible ne manque',()=>{
 const {camera,m,g,matrices,colors,cull}=setup();
 const mat=new T.Matrix4(),sphere=new T.Sphere();
 for(let i=0;i<96;i++){
  const r=i/96*2*Math.PI;camera.aspect=i%3===0?393/852:852/393;camera.zoom=i%5===0?2:1;
  camera.position.set(Math.sin(r)*34,2+i%13,Math.cos(r)*29);camera.lookAt(-70*Math.sin(r),i%19,70*Math.cos(r));camera.updateProjectionMatrix();
  const native=nativeFrustum(camera);
  cull.update(camera);
  const drawn=new Set(Array.from({length:m.count},(_,i)=>Math.round(m.instanceColor.array[i*3]*160)));
  let needed=0;
  for(let j=0;j<160;j++){
   if(!native.intersectsSphere(sphere.copy(g.boundingSphere).applyMatrix4(mat.fromArray(matrices,j*16))))continue;
   needed++;
   assert.ok(drawn.has(j),`arbre ${j} absent, cadrage ${i}`);
  }
  assert.ok(m.count<160);assert.ok(m.count>=needed);
  for(let k=0;k<m.count;k++){
   const j=Math.round(m.instanceColor.array[k*3]*160);
   assert.deepEqual(m.instanceMatrix.array.slice(k*16,k*16+16),matrices.slice(j*16,j*16+16));
   assert.deepEqual(m.instanceColor.array.slice(k*3,k*3+3),colors.slice(j*3,j*3+3));
  }
 }
});
test('Pas de transfert GPU à l’arrêt ; demi-tour et changement de vue immédiats',()=>{
 const {camera,m,cull}=setup();cull.update(camera);
 const before=m.instanceMatrix.version,stats=cull.stats();
 for(let i=0;i<50;i++)cull.update(camera);
 assert.equal(m.instanceMatrix.version,before);assert.equal(cull.stats().updates,stats.updates);
 camera.rotateY(Math.PI);cull.update(camera);
 assert.equal(cull.stats().updates,stats.updates+1);assert.ok(m.instanceMatrix.version>before);
 camera.aspect=.5;camera.updateProjectionMatrix();cull.update(camera);
 assert.equal(cull.stats().updates,stats.updates+2);
});
test('Le passage en multicaméra et le repli restituent exactement la liste complète',()=>{
 const {camera,m,matrices,colors,cull}=setup();cull.update(camera);assert.ok(m.count<160);
 cull.update(new T.ArrayCamera([camera]));assert.equal(m.count,160);
 assert.deepEqual(m.instanceMatrix.array,matrices);assert.deepEqual(m.instanceColor.array,colors);
 cull.update(camera);assert.ok(m.count<160);cull.restore();assert.equal(m.count,160);
 assert.deepEqual(m.instanceMatrix.array,matrices);assert.deepEqual(m.instanceColor.array,colors);
});
