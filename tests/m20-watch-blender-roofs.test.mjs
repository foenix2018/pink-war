import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {loadWatchRoofSkins} from '../dist/m20-watch-roof-skins.js';
const file=new URL('../dist/assets/m20/veille-enveloppes.glb',import.meta.url);
test('Four roof skins use the existing profiles and stay entirely above the stock roof slabs',()=>{
 const b=read(file),j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));
 assert.equal(j.meshes.length,4);assert.equal(j.materials.length,1);assert.ok(b.length<830000);
 const plan=[[1,-140,35,3.8],[2,-60,35,2.91],[4,20,-45,2.21],[5,20,45,3.79]];
 for(const [id,x,z,h] of plan){
  const node=j.nodes.find(x=>x.name===`Toit / secteur ${id}`);
  const p=j.meshes[node.mesh].primitives[0],a=j.accessors[p.attributes.POSITION];
  assert.ok(Math.abs(node.translation[0]-x)<.001&&Math.abs(node.translation[2]-z)<.001&&Math.abs(node.translation[1]-19.496)<.001);
  assert.ok(a.min[0]>-17.35&&a.max[0]<17.35&&a.min[1]>-.12&&a.max[1]<h+.17&&a.min[2]>-16.22&&a.max[2]<16.22);
  assert.ok(j.accessors[p.indices].count/3<3500);
  assert.ok(p.attributes.COLOR_0!==undefined);
 }
});
test('Stock roof stays visible while waiting and if the asset cannot load',async()=>{
 const stock={visible:true};
 const kit=loadWatchRoofSkins({},stock,{loadAsync:()=>Promise.reject(Error('offline'))});
 assert.equal(stock.visible,true);assert.equal(await kit.ready,false);assert.equal(stock.visible,true);
});
