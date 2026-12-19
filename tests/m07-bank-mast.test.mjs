import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {buildM07BankMast} from '../dist/m07-bank-mast.js';
import {mergeIndexedM07} from '../dist/m07-indexed-static.js';
import {terrainHeight} from '../dist/foret.js';
test('the plinth is keyed below local terrain and the red marker stays in place',()=>{
 const {mesh,signal}=buildM07BankMast(T,terrainHeight,new T.MeshStandardMaterial({vertexColors:true}));
 assert.deepEqual(signal,[-31.8,terrainHeight(-34,-14)+13.6,-14,0xff2a2a]);
 const p=mesh.geometry.attributes.position;
 for(let i=0;i<8;i++)assert.ok(p.getY(i)<terrainHeight(p.getX(i),p.getZ(i))-.12);
 mesh.geometry.computeBoundingBox();
 assert.ok(mesh.geometry.boundingBox.min.x>=-36.16&&mesh.geometry.boundingBox.max.x<=-31.75);
 assert.ok(mesh.geometry.boundingBox.max.y<=terrainHeight(-34,-14)+14.181);
});
test('existing vertex-colour batch can drop UV storage without an extra draw',()=>{
 const material=new T.MeshStandardMaterial({vertexColors:true});
 const {mesh}=buildM07BankMast(T,()=>0,material);
 const g=new T.BoxGeometry();g.setAttribute('color',new T.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(.25),3));
 const objects=mergeIndexedM07(T,[mesh,new T.Mesh(g,material)]);
 assert.equal(objects.length,1);assert.equal(objects[0].geometry.attributes.uv,undefined);
 assert.ok(objects[0].geometry.index&&objects[0].geometry.attributes.color);
});
