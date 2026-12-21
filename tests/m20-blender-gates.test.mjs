import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {attachVeilleGates} from '../dist/m20-blender-gates.js';

const b=readFileSync(new URL('../dist/assets/m20/veille-sas.glb',import.meta.url));
const gltf=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));
const bin=28+b.readUInt32LE(12);
const vertices=mesh=>mesh.primitives.flatMap(p=>{
 const a=gltf.accessors[p.attributes.POSITION], v=gltf.bufferViews[a.bufferView];
 return Array.from({length:a.count},(_,i)=>Array.from({length:3},(_,j)=>b.readFloatLE(bin+v.byteOffset+(a.byteOffset??0)+i*(v.byteStride??12)+4*j)));
});

test('Blender GLB is textured, batched and keeps both articulated groups',()=>{
 assert.equal(b.toString('ascii',0,4),'glTF');assert.equal(b.readUInt32LE(8),b.length);
 assert.ok(b.length<1_200_000);
 assert.ok(gltf.materials.some(m=>m.normalTexture&&m.pbrMetallicRoughness.baseColorTexture&&m.pbrMetallicRoughness.metallicRoughnessTexture));
 const frame=gltf.nodes.find(n=>n.name==='AEGIS_FRAME'),leaf=gltf.nodes.find(n=>n.name==='AEGIS_LEAF');
 assert.equal(frame.children.length,2);assert.equal(leaf.children.length,2);
 const framePoints=frame.children.flatMap(i=>vertices(gltf.meshes[gltf.nodes[i].mesh]));
 const leafPoints=leaf.children.flatMap(i=>vertices(gltf.meshes[gltf.nodes[i].mesh]));
 assert.ok(framePoints.every(([x,y,z])=> y>=-.002&&y<=5.232&&Math.abs(z)<.491&&(y>=4.316||Math.abs(x)>=4.199)));
 assert.ok(leafPoints.every(([x,y,z])=>Math.abs(x)<=4.18&&y>=-.001&&y<4.26&&Math.abs(z)<.25));
 const triangleCount=gltf.meshes.flatMap(m=>m.primitives).reduce((s,p)=>s+gltf.accessors[p.indices].count/3,0);
 assert.ok(triangleCount<11_000,triangleCount);
 assert.ok(gltf.meshes.every(m=>m.primitives.length===1));
 assert.ok(gltf.meshes.some(m=>m.primitives[0].attributes.COLOR_0!==undefined));
});
class Group{
 constructor(name){this.name=name;this.children=[];this.scale={x:1,y:1};this.position={y:0};this.visible=true;}
 add(...o){for(const x of o){x.parent=this;this.children.push(x);}}
 traverse(cb){cb(this);for(const x of this.children)x.traverse(cb);}
 getObjectByName(n){if(n===this.name)return this;for(const x of this.children){const a=x.getObjectByName(n);if(a)return a;}}
 clone(){const g=new Group(this.name);for(const k of ['isMesh','geometry','material'])g[k]=this[k];g.add(...this.children.map(x=>x.clone()));return g;}
 removeFromParent(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);}
}
const gate=widthScale=>({frame:new Group(),leaf:new Group(),fallback:[new Group(),new Group()],widthScale});
const mockScene=()=>{
 const root=new Group('gltf'),a=new Group('AEGIS_FRAME'),b=new Group('AEGIS_LEAF');
 const disposed={n:0},free=()=>disposed.n++,texture={isTexture:true,dispose:free},geometry={dispose:free},material={map:texture,dispose:free};
 for(const n of [a,b]){let m=new Group();Object.assign(m,{isMesh:true,geometry,material});n.add(m);}
 root.add(a,b);return {scene:root,disposed};
};
test('Four gates switch together and retain open state and wider exit',async()=>{
 const stock=mockScene(), gates=[1,1,1,6.15/4.2].map(gate);
 gates[3].leaf.position.y=4.38;gates[3].leaf.scale.y=.05;
 const task=attachVeilleGates(new Map(gates.entries()),{loadAsync:async()=>stock},{compact:true});
 assert.equal(await task.ready,true);assert.equal(task.count(),4);
 assert.ok(gates.every(g=>g.fallback.every(x=>!x.visible)));
 assert.equal(gates[3].leaf.children[0].scale.x,6.15/4.2);
 assert.equal(gates[3].leaf.position.y,4.38);assert.equal(gates[3].leaf.scale.y,.05);
 assert.equal(gates[0].frame.children[0].children[0].castShadow,false);
 task.dispose();assert.equal(task.count(),0);assert.equal(stock.disposed.n,3);
});
test('Asset failure leaves the existing gates untouched',async()=>{
 const g=gate(1),task=attachVeilleGates(new Map([[0,g]]),{loadAsync:async()=>{throw new Error('offline');}});
 assert.equal(await task.ready,false);assert.equal(g.frame.children.length,0);assert.ok(g.fallback.every(x=>x.visible));
});
test('An abandoned load is disposed without modifying the level',async()=>{
 const g=gate(1),r=mockScene(),task=attachVeilleGates(new Map([[0,g]]),{loadAsync:async()=>r});
 task.dispose();assert.equal(await task.ready,false);assert.equal(r.disposed.n,3);assert.ok(g.fallback.every(x=>x.visible));
});
