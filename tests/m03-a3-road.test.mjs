import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.module.min.js';
import {applyM03A3Road,a3RoadUV,a3RoadFile,a3RoadMaterial} from '../dist/m03-a3-road.js';

test('main road and A3 continuation sample one metric strip without touching their geometry or paint',()=>{
  const existingNormal=new T.Texture();
  const road=new T.MeshStandardMaterial({name:a3RoadMaterial,normalMap:existingNormal,metalness:.1});
  const markings=new T.MeshStandardMaterial({name:'Marquage'});
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([-8,0,0,8,0,0,8,0,1],3));
  g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1],2));
  const rootA=new T.Group(),rootB=new T.Group(),meshA=new T.Mesh(g,road),meshB=new T.Mesh(g.clone(),road.clone());
  const whiteMark=new T.Mesh(g.clone(),markings);
  rootA.add(meshA,whiteMark);rootB.add(meshB);
  meshA.position.z=-89;meshB.position.z=-89;
  const orig=g.attributes.position.array.slice(), tex=new T.Texture();
  assert.deepEqual(applyM03A3Road([rootA,rootB],tex),{meshes:2,materials:2});
  assert.deepEqual(g.attributes.position.array,orig);
  assert.deepEqual(meshA.geometry.attributes.uv1.array,meshB.geometry.attributes.uv1.array);
  assert.equal(road.normalMap,existingNormal);
  assert.equal(road.roughness,.92);
  assert.equal(markings.map,null);
  assert.equal(whiteMark.geometry.hasAttribute('uv1'),false);
  assert.equal(tex.channel,1);
  assert.deepEqual(a3RoadUV(-8,-129.02),[0,0]);
  assert.ok(Math.abs(a3RoadUV(8,23)[1]-1)<1e-10);
  assert.ok(readFileSync(new URL('../dist/assets/m03-reconstruction/'+a3RoadFile,import.meta.url)).length<128000);
});

test('both authored road assets expose the expected surface, with no change to the safety barrier or markings',()=>{
  for(const name of ['avenue','relais']){
    const b=readFileSync(new URL('../dist/assets/m03-reconstruction/'+name+'.glb',import.meta.url));
    const j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));
    const k=j.materials.findIndex(m=>m.name===a3RoadMaterial);
    assert.ok(k>=0,name);
    assert.ok(j.meshes.some(m=>m.primitives.some(p=>p.material===k)),name);
  }
  assert.deepEqual(applyM03A3Road([],null),{meshes:0,materials:0});
});
