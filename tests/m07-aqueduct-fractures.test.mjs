import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {m07Fracture} from '../dist/m07-aqueduct-fractures.js';
const profiles=['end0','end1','fall0','fall1','fall2'];
for(const name of profiles)test(name+' : triangles non dégénérés et dans le volume existant',()=>{
 const g=m07Fracture(T,name,1,1,1),p=g.attributes.position;
 g.computeBoundingBox();
 assert.ok(g.boundingBox.min.toArray().every(v=>v>=-.501));
 assert.ok(g.boundingBox.max.toArray().every(v=>v<=.501));
 for(let k=0;k<p.count;k+=3){
  const a=new T.Vector3().fromBufferAttribute(p,k), b=new T.Vector3().fromBufferAttribute(p,k+1), c=new T.Vector3().fromBufferAttribute(p,k+2);
  assert.ok(b.sub(a).cross(c.sub(a)).lengthSq()>1e-8);
 }
 if(name.startsWith('end')){
  const ray=new T.Raycaster(new T.Vector3(1,.03,.05),new T.Vector3(-1,0,0));
  const hits=ray.intersectObject(new T.Mesh(g,new T.MeshBasicMaterial()));
  assert.ok(hits[0]?.point.x>.1&&hits[0].point.x<.49,'cassure visible depuis la brèche');
  assert.equal(g.boundingBox.min.x,-.5);
 }
});
test('les cinq silhouettes ne réemploient pas le même profil',()=>{
 const shape=name=>JSON.stringify([...m07Fracture(T,name,1,1,1).attributes.position.array]);
 assert.equal(new Set(profiles.map(shape)).size,5);
});
