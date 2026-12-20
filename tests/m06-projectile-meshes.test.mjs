import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {makeM06ProjectileMeshes} from '../dist/m06-projectile-meshes.js';

test('reuse the same geometry and team colours with no expired shells left in the scene',()=>{
 const scene=new T.Scene(),geometry=new T.SphereGeometry(.07,6,4);
 const materials={friendly:new T.MeshBasicMaterial({color:0xff8ac4}),hostile:new T.MeshBasicMaterial({color:0xff4659})};
 const bolts=makeM06ProjectileMeshes({T,scene,geometry,materials});
 const material=b=>b.hostile?materials.hostile:materials.friendly;
 const shot=(id,hostile)=>({id,hostile,x:id*.04,y:1,z:-id*.11});
 let baselineCreations=0,previous=new Map();
 for(let frame=0;frame<20;frame++){
  const roster=Array.from({length:12},(_,i)=>shot(frame*6+i,!!(frame%2?(i%2):(i%3))));
  for(const b of roster)if(!previous.has(b.id))baselineCreations++;
  // Preserve launch colours for unchanged IDs in this replay fixture.
  for(const b of roster)if(previous.has(b.id))b.hostile=previous.get(b.id).hostile;
  previous=new Map(roster.map(b=>[b.id,b]));
  bolts.sync(roster);
  assert.deepEqual(scene.children.map(o=>[...o.position.toArray(),o.material,o.geometry]),
    roster.map(b=>[b.x,b.y,b.z,material(b),geometry]));
 }
 assert.equal(baselineCreations,126);
 assert.deepEqual(bolts.stats(),{created:12,reused:114,active:12,reserved:0});
 bolts.clear();assert.deepEqual(scene.children,[]);
 assert.equal(bolts.stats().reserved,12);
});

test('the idle reserve is bounded but live shots are not capped',()=>{
 const scene=new T.Scene(),geometry=new T.SphereGeometry(),material=new T.MeshBasicMaterial();
 const bolts=makeM06ProjectileMeshes({T,scene,geometry,materials:{friendly:material,hostile:material},capacity:3});
 const batch=Array.from({length:9},(_,id)=>({id,x:id,y:0,z:0}));
 bolts.sync(batch);assert.equal(scene.children.length,9);
 bolts.sync([]);assert.equal(scene.children.length,0);assert.equal(bolts.stats().reserved,3);
 bolts.sync([{id:88,x:2,y:4,z:6,hostile:true}]);assert.deepEqual(scene.children[0].position.toArray(),[2,4,6]);
});

test('existing IDs retain their original mesh colour, matching the prior renderer on deflection',()=>{
 const scene=new T.Scene(), geometry=new T.SphereGeometry();
 const materials={friendly:new T.MeshBasicMaterial({color:0xff8ac4}),hostile:new T.MeshBasicMaterial({color:0xff4659})};
 const bolts=makeM06ProjectileMeshes({T,scene,geometry,materials});
 const bullet={id:1,x:0,y:1,z:0,hostile:true};
 bolts.sync([bullet]);const mesh=scene.children[0];
 Object.assign(bullet,{hostile:false,x:4});bolts.sync([bullet]);
 assert.equal(scene.children[0],mesh);assert.equal(mesh.material,materials.hostile);assert.equal(mesh.position.x,4);
 bolts.sync([{...bullet,id:2}]);assert.equal(scene.children[0],mesh);assert.equal(mesh.material,materials.friendly);
});
