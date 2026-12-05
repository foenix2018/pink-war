import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {buildCaserneFuelValve,buildCaserneRadio} from '../dist/m01-caserne-controls.js';

const materials=()=>Object.fromEntries(['steel','dark','plate','rust','red','yellow','paintedMetal','black','screenOff','amber','white'].map(k=>[k,new T.MeshStandardMaterial({name:k})]));
const bounds=o=>new T.Box3().setFromObject(o);
const stats=o=>{
  const meshes=[];
  o.traverse(n=>{if(n.isMesh){assert.ok(n.geometry.attributes.position.array.every(Number.isFinite));meshes.push(n);}});
  return {calls:meshes.length,tris:meshes.reduce((n,m)=>n+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0)};
};
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-4);
for(const low of [true,false]){
  test(`Caserne fuel wheel is housed, capped and rotates independently (low=${low})`,()=>{
    const root=new T.Group(),M=materials(),wheel=buildCaserneFuelValve(T,root,{M,low});
    assert.equal(wheel.parent,root);
    const fixed=root.children.filter(c=>c!==wheel);
    const shaft=fixed.find(c=>c.material===M.steel);
    assert.ok(bounds(shaft).max.z>.45,'stem reaches the wheel');
    const before=fixed.map(g=>bounds(g).clone());
    const b=bounds(wheel);
    close((b.min.y+b.max.y)/2,1.10);
    assert.ok(b.max.x-b.min.x<.4);
    wheel.rotation.z=-Math.PI*.78;
    fixed.forEach((g,i)=>assert.ok(bounds(g).equals(before[i])));
    assert.ok(bounds(root).max.z<.58);
    const n=stats(root);
    assert.ok(n.calls<=9&&n.tris<3200);
  });

  test(`Caserne radio rests on the original tabletop, within reach (low=${low})`,()=>{
    const root=new T.Group(),M=materials(),radio=buildCaserneRadio(T,root,{M,top:.9,low});
    const b=bounds(radio);
    close(b.min.y,.9);
    assert.ok(b.max.y<1.65&&b.min.z>-.48&&b.max.z<.04&&b.max.x-b.min.x<.65);
    const chassis=radio.children.find(c=>c.material===M.paintedMetal);
    assert.ok(chassis);
    const {position:p}=chassis.geometry.attributes;
    assert.ok(p.count>24);
    const faceDepths=new Set();
    for(let i=0;i<p.count;i++)faceDepths.add(p.getZ(i).toFixed(3));
    assert.ok(faceDepths.size>=5,'profile is not a box');
    const n=stats(root);
    assert.ok(n.calls<=8&&n.tris<2000);
  });
}
