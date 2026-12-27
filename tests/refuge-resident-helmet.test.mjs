import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {removeRefugeHelmet} from '../dist/aegis-refuge-life.js';
test('refuge helmet and grille disappear from residents, not head, clothes, or shared material',()=>{
 const original=new T.Group();for(const name of ['civ_work_helmet','civ_work_opacity','civ_work_head','civ_work_hair','civ_work_body','visiteur_helmet']){
  const m=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({name}));m.name=name;original.add(m);
 }
 const copy=original.clone(true);removeRefugeHelmet(copy);
 assert.equal(copy.getObjectByName('civ_work_helmet').visible,false);assert.equal(copy.getObjectByName('civ_work_opacity').visible,false);
 for(const name of ['civ_work_head','civ_work_hair','civ_work_body','visiteur_helmet'])assert.equal(copy.getObjectByName(name).visible,true);
 assert.ok(original.children.every(m=>m.visible));assert.ok(original.children.every(m=>m.material.visible));
});
