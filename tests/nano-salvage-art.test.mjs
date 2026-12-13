import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createNanoSalvageArt,nanoSalvageAppearance,nanoSalvagePieceCount} from '../dist/nano-salvage-art.js';
import {setShadowMode} from '../dist/shadow-options.js';

const forms=['cassette','cartouche','module'];
const enemy=['synth','probe','sentinel'];
const drop=(i,patch={})=>({id:i+1,x:i,y:2,z:5,form:enemy[i%3],landed:true,...patch});
const player={x:1,z:5,elevation:2};
test('physical salvage families use three different meshes with stable worn finishes, also for legacy saves',()=>{
 const scene=new T.Scene(),art=createNanoSalvageArt(T,scene);
 const loot=enemy.map((_,i)=>drop(i));
 assert.deepEqual(loot.map(d=>nanoSalvageAppearance(d).form),forms);
 assert.equal(nanoSalvageAppearance(drop(0,{elite:true})).form,'module');
 const legacy={id:1,key:'nid:2',x:-3,z:2};
 assert.deepEqual(nanoSalvageAppearance(legacy),nanoSalvageAppearance({...legacy,id:999}));
 art.update(loot,1,player);
 const geometry=forms.map(f=>scene.getObjectByName('Nano '+f).geometry);
 assert.equal(new Set(geometry.map(g=>g.attributes.position.count)).size,3);
 for(const g of geometry){
  g.computeBoundingBox();
  assert.ok(g.boundingBox.min.y>=0&&g.boundingBox.max.y<.2);
  assert.ok(g.attributes.color&&g.attributes.normal&&g.attributes.position.count<3000);
 }
 assert.equal(art.count(),3);
 assert.equal(art.draws(),6);
 art.dispose();assert.equal(scene.children.length,0);
});
test('N1 visual fall settles before the unchanged collection window; native airborne drops follow canonical elevation',()=>{
 const scene=new T.Scene(),art=createNanoSalvageArt(T,scene),mat=new T.Matrix4(),d=drop(0,{visualSpawnAt:1});
 const body=scene.getObjectByName('Nano cassette'),contact=scene.getObjectByName('Nanos · ombres de contact');
 art.update([d],1,player);body.getMatrixAt(0,mat);assert.ok(mat.elements[13]>d.y+.14);assert.equal(contact.count,0);
 art.update([d],1.22,player);body.getMatrixAt(0,mat);assert.ok(mat.elements[13]>d.y);
 art.update([d],1.36,player);body.getMatrixAt(0,mat);assert.equal(mat.elements[13],d.y);assert.equal(contact.count,1);
 const air=drop(0,{landed:false,y:8});art.update([air],2,player);body.getMatrixAt(0,mat);assert.ok(mat.elements[13]>8);
 air.y=2;air.landed=true;art.update([air],2.20,player);art.update([air],2.37,player);body.getMatrixAt(0,mat);assert.equal(mat.elements[13],2);
 art.dispose();
});
test('mobile geometry uses at most seven drop batches and respects shadow options and distance',()=>{
 const scene=new T.Scene(),art=createNanoSalvageArt(T,scene);
 try{
  const drops=Array.from({length:75},(_,i)=>drop(i));
  art.update(drops,3,player);assert.equal(art.count(),64);assert.ok(art.draws()<=7);
  const contact=scene.getObjectByName('Nanos · ombres de contact');
  assert.equal(contact.count,21);
  setShadowMode('off');art.update(drops,3,player);assert.equal(contact.count,0);
  assert.equal(art.count(),64);
  art.update([],3,player);assert.equal(art.draws(),0);
 }finally{setShadowMode('realistic');art.dispose();}
});

test('larger balances mean visibly more ground pieces, regardless of enemy shape',()=>{
 assert.deepEqual([7,10,11,18,19,30,31,45,46,8500].map(nanoSalvagePieceCount),[1,1,2,2,3,3,4,4,5,5]);
 const scene=new T.Scene(),art=createNanoSalvageArt(T,scene);
 const cells=scene.getObjectByName('Nanos · cellules séparées');
 const loot=[drop(0,{value:8}),drop(1,{value:24}),drop(2,{value:50})];
 art.update(loot,1,player);
 assert.equal(art.count(),1+3+5);
 assert.equal(cells.count,6);
 assert.ok(art.draws()<=7);
 assert.deepEqual(loot.map(d=>d.value),[8,24,50]);
 art.update(Array.from({length:75},(_,i)=>drop(i,{value:82})),2,player);
 assert.equal(cells.count,64*4);
 assert.equal(art.count(),64*5);
 art.dispose();
});

test('dark broken fragments scale separately from collectible parts, remain grounded and clear with their source',()=>{
 const scene=new T.Scene(),art=createNanoSalvageArt(T,scene),mat=new T.Matrix4(),d=drop(0,{value:53});
 const fragments=scene.getObjectByName('Nanos · éclats noirs');
 assert.ok(fragments.material.isMeshStandardMaterial);
 assert.ok(Math.max(...fragments.geometry.attributes.color.array)<.08);
 art.update([d],0,player);assert.equal(art.count(),5);assert.equal(art.fragmentCount(),11);
 fragments.getMatrixAt(0,mat);const start=mat.clone();
 assert.ok(Math.abs(start.elements[13]-2.003)<1e-5);
 art.update([d],4,player);fragments.getMatrixAt(0,mat);assert.deepEqual(mat.elements,start.elements);
 assert.equal(art.fragmentCount(),11);
 art.update([d],4,{...player,x:30});assert.equal(art.fragmentCount(),0);assert.equal(art.count(),5);
 art.update([d],4,player);assert.equal(art.fragmentCount(),11);
 art.update([],4,player);assert.equal(art.fragmentCount(),0);assert.equal(art.count(),0);
 art.dispose();assert.equal(scene.children.length,0);
});
