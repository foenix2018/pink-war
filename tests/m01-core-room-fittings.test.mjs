import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {Assembly} from '../dist/geo.js';
import {addM01CoreRoomFittings} from '../dist/m01-core-room-fittings.js';
test('the three Vesper core fixtures are finite batched room dressings, not floor content',()=>{
 const M=new Proxy({},{get(o,k){return o[k]||=new T.MeshStandardMaterial();}}),g=new T.Group(),a=new Assembly();
 assert.deepEqual(addM01CoreRoomFittings(T,a,M,M.enamel),{laboratoire:1,connexion:1,commerce:1});
 a.build(g);assert.ok(g.children.length<=7);
 const box=new T.Box3().setFromObject(g);assert.ok(box.min.y>1.045&&box.max.y<2.10);
 g.traverse(o=>{if(o.isMesh)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));});
});
