import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {createNanoMotePool,nanoMoteAlpha} from '../dist/nano-particle-visual.js';
import {createNanoWeaponCloud,nanoSwapStage,NANO_SWAP_SOLID_AT,NANO_SWAP_END} from '../dist/nano-weapon-swap.js';
import {createNanoReloadBeam} from '../dist/nano-reload-beam.js';

test('motes organiques: bord transparent, coeur lumineux et gradient sans carré',()=>{
 assert.ok(nanoMoteAlpha(0,0)>.9);assert.ok(nanoMoteAlpha(.5,0)>0);
 for(const u of [-1,-.97,.97,1])for(const v of [-1,-.7,0,.7,1])assert.equal(nanoMoteAlpha(u,v),0);
 for(let i=0;i<32;i++)assert.equal(nanoMoteAlpha(.99*Math.cos(i),.99*Math.sin(i)),0);
 assert.ok(nanoMoteAlpha(.3,.1)>nanoMoteAlpha(.7,.1));
 const root=new T.Group(),m=createNanoMotePool(T,root,32,'test');
 assert.equal(root.children.length,1);assert.ok(m.mesh.isInstancedMesh);
 assert.equal(m.mesh.geometry.index.count,18);assert.equal(m.mesh.material.depthWrite,false);
 assert.equal(m.mesh.material.forceSinglePass,true);
 assert.equal(m.mesh.material.map.image.width,64);
 const a=m.mesh.material.map.image.data;assert.equal(a[3],0);assert.ok(a[(32*64+32)*4+3]>230);
 m.tint(0x57baff);m.put(0,0,0,0,.04,.05,.03,1);m.finish(1,.8);
 assert.equal(m.mesh.count,1);assert.equal(m.mesh.visible,true);
 m.hide();assert.equal(m.mesh.count,0);assert.equal(m.mesh.visible,false);
 m.dispose();assert.equal(root.children.length,0);
});

test('nuage de changement: une seule instance, positions finies, teinte et cycle inchangés',()=>{
 const root=new T.Group(),models=[new T.Group(),new T.Group()];
 const a=new T.Mesh(new T.BoxGeometry(.4,.1,.2),new T.MeshBasicMaterial()),b=new T.Mesh(new T.TorusGeometry(.12,.03,8,16),new T.MeshBasicMaterial());
 models[0].add(a);models[1].add(b);root.add(...models);
 const fx=createNanoWeaponCloud(T,root),m=root.children.find(x=>x.isInstancedMesh);
 assert.equal(root.children.length,3);assert.equal(m.visible,false);
 for(const age of [.01,.085,.12,.17,.231,.34]){
  fx.update({id:1,from:0,to:1,age},models,new Set(),0xff65b1,1);
  assert.equal(m.count,156);assert.ok(m.visible);assert.ok(m.instanceMatrix.array.every(Number.isFinite));
 }
 const tint=new T.Color();m.getColorAt(3,tint);assert.ok(tint.r>tint.b);
 fx.update({id:2,from:1,to:0,age:.14},models,new Set(),0x57baff,1);m.getColorAt(3,tint);assert.ok(tint.b>tint.r);
 fx.update(null,models,new Set(),0,1);assert.equal(m.visible,false);
 assert.ok(NANO_SWAP_SOLID_AT<.25&&NANO_SWAP_END>.25);assert.equal(nanoSwapStage(.17).visible,false);assert.equal(nanoSwapStage(.231).visible,true);
 fx.dispose();assert.equal(root.children.length,2);
 for(const o of [a,b]){o.geometry.dispose();o.material.dispose();}
});

test('recharge: 60 motes fins dans le flux et couronne, trois draws maximum, invisibilité et libération',()=>{
 const scene=new T.Scene(),fx=createNanoReloadBeam(T,scene,0x57baff);
 const root=scene.children[0],m=root.children.find(o=>o.isInstancedMesh);
 assert.equal(root.children.length,3);assert.equal(fx.visible,false);
 for(const target of [new T.Vector3(1,.5,-2),new T.Vector3(0,2,0),new T.Vector3(0,-2,0)]){
  fx.update(new T.Vector3(),target,2.1,.5);assert.equal(fx.visible,true);assert.equal(m.count,60);assert.ok(m.instanceMatrix.array.every(Number.isFinite));
 }
 fx.update(new T.Vector3(),new T.Vector3(.0001,0,0),1,.5);assert.equal(fx.visible,false);assert.equal(m.visible,false);
 fx.update(new T.Vector3(),new T.Vector3(1,0,0),1,.5);fx.hide();assert.equal(fx.visible,false);assert.equal(m.count,0);
 fx.dispose();assert.equal(scene.children.length,0);
});
