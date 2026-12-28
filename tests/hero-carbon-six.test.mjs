import * as T from '../dist/vendor/three.webgpu.min.js';
import {attachHeroHelmet} from '../dist/hero-helmets.js';
import {fitFreeGlove,settleSixHand,SIX_HAND} from '../dist/hero-posing.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {carbonSixPiece,carbonSixHelmet} from '../dist/hero-carbon-six.js';
import {ULTIMATE_PIECES, ultimateMaterials, carbonUV} from '../dist/hero-ultimate-carbon.js';

for(const id of ['ghju','lylu']){
 const blue=id==='lylu';
 test(id+' · pièces rigides de la tenue 6',()=>{
  const materials=ultimateMaterials({id});
  const names=[...ULTIMATE_PIECES.map(([name])=>name),'uc_belt'];
  assert.equal(new Set(names).size,11);
  let count=0;
  for(const name of names){
   const {primitives}=carbonSixPiece(name,blue);
   assert(primitives.some(p=>p.material==='uc_carbon'),name);
   for(const {geometry,material,triangles} of primitives){
    assert(materials[material],material);
    carbonUV(geometry);
    const {position,normal,uv}=geometry.attributes;
    assert.equal(position.count,triangles*3);
    for(const a of [normal,position,uv]){
     assert.equal(a.count,position.count);
     assert(a.array.every(Number.isFinite),name);
    }
    count+=triangles;
    geometry.dispose();
   }
  }
  assert(count>0&&count<10000);
  for(const m of Object.values(materials))m.dispose();
 });
 test(id+' · teinte et articulation de la visière',()=>{
  const helmet=carbonSixHelmet(blue),pivot=helmet.group.getObjectByName('Visière articulée');
  const lens=pivot.getObjectByName('Carbone VI / glass').material;
  assert.equal(lens.color.b>lens.color.r,blue);
  assert.equal(pivot.rotation.x,0);
  helmet.visor(true);helmet.update(1/60);
  const mid=pivot.rotation.x;
  helmet.settle();assert(mid>0&&mid<pivot.rotation.x);
  helmet.visor(false);helmet.settle();assert.equal(pivot.rotation.x,0);
  helmet.dispose();
 });
}

for(const id of ['ghju','lylu']){
 test(id+' · assise du casque sans accumulation sur les autres tenues',async()=>{
  const head=new T.Bone(),actor={bones:[head],bone:()=>head,data:{bones:[{inverse:new T.Matrix4().toArray()}]}};
  const model={actor,equipmentLevel:5};
  const helmet=attachHeroHelmet(model,{id},{load:async()=>({scene:new T.Group(),clips:[],geometries:[],materials:[]}),loadFace:null});
  assert(await helmet.ready);
  for(const n of [6,6,5,6,4,1]){
   model.equipmentLevel=n;helmet.sync(n);
   assert.equal(helmet.anchor.position.y,n===6?(id==='lylu'?-.020:-.018):0);
   assert.equal(head.position.y,0);
  }
  helmet.dispose();
 });
}
test('Les deux mains conservent le pivot du poignet et retrouvent leur taille initiale',()=>{
 for(const sign of [-1,1]){
  const glove=new T.Group();glove.position.set(.03,.052,.098);glove.scale.set(.81*sign,.81,.81);
  const position=glove.position.clone(),scale=glove.scale.clone();
  for(const active of [true,true,false,true,false]){
   fitFreeGlove(glove,active);
   assert(glove.position.equals(position));
   assert.equal(glove.scale.x,sign*(active?SIX_HAND.width:.81));
   if(!active)assert(glove.scale.equals(scale));
  }
 }
});
test('Le pouce se détend progressivement après la frappe',()=>{
 const rotation=new T.Euler(-.8,0,.5);
 const rig={pouce:{base:{rotation}},pose(){},maj(){}};
 settleSixHand(rig,1/60);
 assert(rotation.x>-.8&&rotation.x<-.21);
 settleSixHand(rig);
 assert(Math.abs(rotation.x+.21)<1e-8);
});
