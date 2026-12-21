import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {relayCraneAnchor,loadRelayCrane} from '../dist/m20-relay-crane.js';
import {renderRelayServices} from '../dist/m20-relay-services.js';
const machine={id:'story-2-0',kind:'turbine',x:-55,y:12,z:19,w:4.8};
const room={id:'sector-2',height:12,h:7};
test('Exactly the isolated overhead rail is replaced; lamps and flush lids stay in place',()=>{
 const stock=[],keep=[],isolated=[];
 const render=(store,optional)=>renderRelayServices(room,[machine],{
  box:(...a)=>store.push(['box',a]),beam:(...a)=>store.push(['beam',a]),light:(...a)=>store.push(['light',a]),...optional});
 const a=render(stock),b=render(keep,{craneBox:(...a)=>isolated.push(['box',a]),craneBeam:(...a)=>isolated.push(['beam',a])});
 assert.deepEqual(a,b);assert.equal(b.plates,5);assert.equal(b.lifters,1);
 assert.deepEqual(keep,stock.slice(24));assert.deepEqual(isolated,stock.slice(0,24));
 assert.equal(keep.filter(([kind])=>kind==='light').length,2);
});
test('One material batch stays below the roof and over five metres above the deck',()=>{
 const b=readFileSync(new URL('../dist/assets/m20/relais-portique.glb',import.meta.url));
 const j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12))),p=j.meshes[0].primitives[0],a=j.accessors[p.attributes.POSITION];
 assert.equal(j.meshes.length,1);assert.equal(j.meshes[0].primitives.length,1);
 assert.ok(a.min[0]>-2.70&&a.max[0]<2.70&&a.min[1]>5.32&&a.max[1]<7.01&&a.min[2]>-.41&&a.max[2]<.41);
 assert.ok(b.length<700000&&j.accessors[p.indices].count/3<5000);
 assert.ok(p.attributes.COLOR_0!==undefined&&j.materials[0].normalTexture);
 assert.deepEqual(relayCraneAnchor(machine),[-55,12,19]);
});
test('A missing asset leaves the stock rail intact',async()=>{
 const stock={visible:true};
 const kit=loadRelayCrane({},machine,stock,{loadAsync:()=>Promise.reject(Error('offline'))});
 assert.equal(await kit.ready,false); assert.equal(stock.visible,true);
});
