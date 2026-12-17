import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const dist=(p)=>new URL('../dist/'+p,import.meta.url);
const source=readFileSync(dist('m06-art.js'),'utf8');
const layout=readFileSync(dist('m06-layout.js'),'utf8');
const blob=gunzipSync(readFileSync(dist('assets/m06/models/yard-logistics.glb.gz')));
const glb=JSON.parse(blob.subarray(20,20+blob.readUInt32LE(12)).toString().trim());
const nodes=glb.nodes.filter(n=>Number.isInteger(n.mesh));
const bounds=(n)=>{
 const p=glb.meshes[n.mesh].primitives[0],v=glb.accessors[p.attributes.POSITION],t=n.translation||[0,0,0];assert.ok(!n.rotation&&!n.scale);
 return [v.min.map((e,i)=>e+t[i]),v.max.map((e,i)=>e+t[i])];
};
test('six contoured tyres contact the same slab, within the original truck box',()=>{
 const tyres=nodes.filter(n=>n.name.startsWith('Pneu /'));
 assert.equal(tyres.length,6);
 for(const n of tyres){
  const [min,max]=bounds(n);assert.ok(Math.abs(min[1]-.012)<.001);assert.ok(min[0]>=-19.4&&max[0]<=-16.6);
  assert.ok(min[2]>=80.4&&max[2]<=87.6&&max[1]<1.07);
 }
});
test('pallet and sleeper stack stay in their authored obstacle footprints',()=>{
 for(const n of nodes.filter(n=>/^(Traverse|Tasseau|Assise|Sangle|Patin|Planche|Caisse métallique|Joint de couvercle|Contreventement|Poignée de caisse)/.test(n.name))){
  const [min,max]=bounds(n);
  const stack=min[0]>0;
  assert.ok(min[0]>=(stack?6:-9.2)&&max[0]<=(stack?10:-6.8),n.name);
  assert.ok(min[2]>=(stack?75:72.8)&&max[2]<=(stack?77:75.2),n.name);
  assert.ok(max[1]<(stack?1:1.4),n.name);
 }
});
test('fallback and collision data stay local to the same three authored props',()=>{
 assert.match(layout,/add\('truck', -18, 84, 1.4, 3.6, 3\)/);
 assert.match(layout,/add\('sleepers', 8, 76, 2, 1, 1\)/);
 assert.match(layout,/add\('crates', -8, 74, 1.2, 1.2, 1.4\)/);
 assert.match(source,/logisticsLoaded&&o\.x===-18&&o\.z===84/);
 assert.match(source,/logisticsLoaded&&o\.kind==='crates'&&o\.x===-8&&o\.z===74/);
 assert.match(source,/logisticsReady[\s\S]+catch\(e=>\{stats\.yardLogistics=\{loaded:false\}/);
});
