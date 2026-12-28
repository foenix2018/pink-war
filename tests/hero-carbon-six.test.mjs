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
