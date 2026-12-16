import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {applyM03CourtSurfaces} from '../dist/m03-court-surfaces.js';

test('court maps leave glazing and markings intact and use metre-scale floor UVs',()=>{
  const root=new T.Group();
  const floor=new T.MeshStandardMaterial({name:'Cour / béton ruisselant'});
  const wall=new T.MeshStandardMaterial({name:'Cour / béton coffré gris'});
  const ceiling=new T.MeshStandardMaterial({name:'Cour / acier carbone'});
  const glass=new T.MeshPhysicalMaterial({name:'Cour / guérite verre feuilleté',transmission:.92});
  const water=new T.MeshStandardMaterial({name:'Cour / huile et flaques'});
  const slab=new T.Mesh(new T.BoxGeometry(23.93,.132,11.87),floor);
  slab.position.set(43.23,.066,-19.40);root.add(slab);
  for(const mat of [wall,ceiling,glass,water])root.add(new T.Mesh(new T.BoxGeometry(),mat));
  const textures={floor:new T.Texture(),wall:new T.Texture(),metal:new T.Texture()};
  const result=applyM03CourtSurfaces(root,textures);
  assert.deepEqual(result.counts,{floor:1,wall:1,metal:1});
  assert.equal(glass.map,null);assert.equal(glass.transmission,.92);
  assert.equal(water.map,null);
  assert.equal(textures.floor.channel,1);
  assert.equal(ceiling.map,textures.metal);
  assert.equal(floor.roughness,.76);
  for(const p of slab.geometry.getAttribute('uv1').array) assert.ok(p>=-.001 && p<=1.001);
  assert.ok(slab.geometry.hasAttribute('uv'));
});
