import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {entrySignFrame,keepEntrySignFace,offsetEntrySign} from '../dist/m07-entry-sign.js';

const base=Object.freeze({x:-80,z:70,yaw:-Math.PI*.196,width:1.55,height:.68,postHalf:.60,front:.102,panelY:1.57});
test('sign is a terrain-fitted one-mesh assembly, without moving the canonical terminal',()=>{
 const p=offsetEntrySign(base),h=(x,z)=>2+x*.05-z*.025;
 const m=entrySignFrame(T,p,h,new T.MeshStandardMaterial()),g=m.geometry,A=g.getAttribute('position');
 assert.ok(Math.abs(Math.hypot(p.x-base.x,p.z-base.z)-1.58)<1e-10);
 assert.ok(p.x>base.x&&p.z>base.z);assert.equal(base.x,-80);
 assert.equal(m.rotation.y,base.yaw);assert.equal(m.position.y,h(p.x,p.z));
 assert.ok(g.index.count>400&&g.index.count%3===0);
 let faceLo=Infinity;
 for(let i=0;i<A.count;i++){
  const y=A.getY(i),z=A.getZ(i);
  if(y>1.31&&y<1.82&&z>.107&&Math.abs(A.getX(i))<.55)faceLo=Math.min(faceLo,y);
  assert.ok(Number.isFinite(y));
 }
 assert.equal(faceLo,Infinity);
});
test('reuse the canvas face and eliminate the panel’s three redundant hardware draws',()=>{
 const q=new T.Group(),face=new T.MeshStandardMaterial();q.userData.panelMaterial=face;
 for(const mat of [new T.MeshStandardMaterial(),face,new T.MeshBasicMaterial(),new T.MeshStandardMaterial()])q.add(new T.Mesh(new T.PlaneGeometry(1,1),mat));
 const original=q.children[1];
 assert.equal(keepEntrySignFace(q),q);
 assert.deepEqual(q.children,[original]);assert.equal(q.userData.panelMaterial,face);
});
