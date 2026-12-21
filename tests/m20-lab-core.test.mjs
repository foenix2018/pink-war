import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {LAB_CORE_URL,loadLabCore} from '../dist/m20-lab-core.js';
const moduleText=file(new URL('../dist/m20-lab.js',import.meta.url),'utf8');
test('Core batch swaps only the central fallback and the portal is initialized before its stats getter',()=>{
 assert.match(moduleText,/stockCore=true;const C=plan.core/);
 assert.match(moduleText,/stockCore=false;const module=6.2/);
 assert.match(moduleText,/loadLabCore\(group,C,coreFallback/);
 assert.ok(moduleText.indexOf('const portalFrame=')<moduleText.indexOf('get:portalFrame.loaded'));
});
test('GLB contains four bounded batches, normal mapped steel and the two independent LED channels',()=>{
 const b=file(new URL(LAB_CORE_URL)),json=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12))),p=json.meshes.flatMap(m=>m.primitives),v=p.map(x=>json.accessors[x.attributes.POSITION]);
 assert.ok(b.length<1800000);assert.equal(p.length,4);
 assert.ok(v.every(x=>[...x.min,...x.max].every(Number.isFinite)));
 assert.ok(json.materials.some(m=>m.normalTexture && m.pbrMetallicRoughness.baseColorTexture));
 const e=json.materials.filter(m=>m.emissiveFactor);assert.deepEqual(e.map(m=>m.name).sort(),['FlowBlue','FlowPink']);
});
function scene(names){
 const disposed={geometry:0,materials:0};
 const data=names.map(name=>({isMesh:true,geometry:{dispose(){disposed.geometry++;}},material:{name,dispose(){disposed.materials++;}},userData:{}}));
 return {data,disposed,position:{set(...p){this.values=p;}},traverse(fn){data.forEach(fn);},removeFromParent(){this.removed=true;}};
}
test('Legacy core remains on malformed GLB or loader failure',async()=>{
 for(const prefab of [null,scene(['FlowPink'])]){
  const stock={visible:true},root={add(){assert.fail('malformed scene attached');}};
  const kit=loadLabCore(root,{x:-17,z:-1},[stock],{},async()=>{if(prefab)return{scene:prefab};throw Error('offline');});
  assert.equal(await kit.ready,false);assert.equal(stock.visible,true);assert.equal(kit.loaded(),false);
  if(prefab)assert.equal(prefab.disposed.geometry,1);
 }
});
test('Both new LED materials track the mission dimming; assets are disposed once',async()=>{
 const stock={visible:true},prefab=scene(['FlowPink','FlowBlue']),flow={pink:{emissiveIntensity:1.9},blue:{emissiveIntensity:1.35}};
 const root={add(o){assert.equal(o,prefab);}},kit=loadLabCore(root,{x:-17,z:-1},[stock],flow,async()=>({scene:prefab}));
 assert.ok(await kit.ready);assert.deepEqual(prefab.position.values,[-17,0,-1]);assert.equal(stock.visible,false);
 assert.equal(prefab.data[0].material.emissiveIntensity,1.9);
 flow.pink.emissiveIntensity=.2;flow.blue.emissiveIntensity=.12;kit.sync();
 assert.deepEqual(prefab.data.map(o=>o.material.emissiveIntensity),[.2,.12]);
 kit.dispose();kit.dispose();assert.equal(stock.visible,true);assert.equal(prefab.disposed.geometry,2);
});
