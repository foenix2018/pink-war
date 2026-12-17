import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {TECH69,seesTech69,makeM01TechnicalBayV69} from '../dist/m01bis-technical-bay-v69.js';
import {makeM01GuardServiceLink} from '../dist/m01bis-guard-service-link.js';
import {OPENING,moveStation} from '../dist/m01bis-world.js';
test('ten additions in survey bounds and outside the station aisle',()=>{
 assert.equal(new Set(TECH69.features).size,10);
 for(const low of [true,false]){
  const bay=makeM01TechnicalBayV69(T,{low});bay.root.updateMatrixWorld(true);
  const a=new T.Box3().setFromObject(bay.root,true);
  assert.ok(a.max.x<-9.38&&a.min.x>=-12.745,JSON.stringify(a));
  assert.ok(a.max.y<3.96&&a.min.y>.001&&a.max.z< -13.78&&a.min.z>=-19.60,JSON.stringify(a));
  assert.equal(bay.stats().draws,5);
  const size=bay.root.children.filter(x=>x.isMesh).reduce((n,x)=>n+x.geometry.attributes.position.count/3,0);
  assert.ok(size<(low?5800:8500),String(size));
  assert.equal(seesTech69(0,-18),false);assert.equal(seesTech69(-9.5,-18),true);
 }
});
test('all three finishes reuse the previously loaded maps without duplicated textures',async()=>{
 const source=makeM01GuardServiceLink(T,{low:true,loader:{loadAsync:async()=>new T.Texture()}});
 const bay=makeM01TechnicalBayV69(T,{source,low:true});
 assert.equal(await bay.ready,true);
 for(let i=0;i<3;i++){
  assert.equal(bay.root.children[i].material.map,source.materials[i].map);
  assert.equal(bay.root.children[i].material.normalMap,source.materials[i].normalMap);
 }
 const light=bay.root.children.at(-1);
 bay.update(-9.5,-18,false);assert.equal(light.intensity,15);
 bay.update(-9.5,-18,true);assert.equal(light.intensity,28);
 bay.update(0,20,true);assert.equal(light.visible,false);
});
test('both gameplay controls and the actual approach stay in the original locations',()=>{
 const steps=OPENING.slice(3,5);
 assert.deepEqual(steps.map(o=>o.at),[[-9.16,-19.19],[-4.54,-21.40]]);
 const p={x:-9.16,z:-19.19};
 for(let i=0;i<42;i++)moveStation(p,.11,0,false,true,false);
 for(let i=0;i<19;i++)moveStation(p,0,-.11,false,true,false);
 assert(Math.hypot(p.x+4.54,p.z+21.4)<.8,JSON.stringify(p));
});
