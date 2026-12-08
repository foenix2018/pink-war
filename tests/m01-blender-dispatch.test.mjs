import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {M01_DISPATCH_ASSEMBLIES,streamM01Dispatch} from '../dist/m01-blender-dispatch.js';
import {DOORS,extensionObstacles,INTERACTIONS} from '../dist/m01-extension-layout.js';
const at=()=>new Promise(resolve=>setImmediate(resolve));

test('dispatch Blender models match the canonical anchors and mobile asset budget',()=>{
 const zip=readFileSync(new URL('../dist/assets/m01-workshop/dispatch-room.glb.gz',import.meta.url));
 assert.ok(zip.length<83_000);
 const glb=gunzipSync(zip),json=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)));
 assert.equal(glb.subarray(0,4).toString(),'glTF');
 assert.deepEqual(json.nodes.map(n=>n.name).sort(),Object.values(M01_DISPATCH_ASSEMBLIES).sort());
 let triangles=0;
 for(const n of json.nodes){
  assert.deepEqual(n.translation??[0,0,0],[0,0,0]);
  const prim=json.meshes[n.mesh].primitives, pos=prim.map(p=>json.accessors[p.attributes.POSITION]);
  const lim=[0,1,2].map(i=>[Math.min(...pos.map(a=>a.min[i])),Math.max(...pos.map(a=>a.max[i]))]);
  triangles+=prim.reduce((a,p)=>a+json.accessors[p.indices].count/3,0);
  assert.ok(lim[1][0]>-.001);
  const o=extensionObstacles().find(o=>M01_DISPATCH_ASSEMBLIES[o.kind]===n.name);
  if(o){
   assert.ok(lim[0].every(e=>Math.abs(e)<=o.hx+.001));
   assert.ok(lim[2].every(e=>Math.abs(e)<=o.hz+.001));
  }
 }
 assert.ok(triangles<6300);
 assert.equal(DOORS.find(d=>d.id==='cta').style,'glass');
 assert.equal(INTERACTIONS.find(i=>i.id==='doc-radio').log,'radio');
 assert.equal(INTERACTIONS.find(i=>i.id==='main-courante').log,'main-courante');
});

function sceneWithAnchors(){
 const world=new T.Scene(),root=new T.Group(),device=new T.Group(),slots={};
 world.add(root);root.add(device);
 for(const id of Object.keys(M01_DISPATCH_ASSEMBLIES)){
  const parent=id==='doc-radio'?device:root,fallback=new T.Group();
  parent.add(fallback);slots[id]={parent,fallback,x:0,y:id==='doc-radio'?.9:0,z:0};
 }
 return {root,slots};
}
test('the single streamed GLB preserves the fallback until complete and changes radio power in place',async()=>{
 const {root,slots}=sceneWithAnchors(),model=new T.Scene();let downloads=0;
 const readout=new T.MeshStandardMaterial({name:'Affichage canal 07'});
 for(const name of Object.values(M01_DISPATCH_ASSEMBLIES)){
  const p=new T.Group();p.name=name;model.add(p);
  if(name==='Radio')p.add(new T.Mesh(new T.BoxGeometry(),readout));
 }
 const deck=streamM01Dispatch(root,slots,{load:async()=>{downloads++;return model;}});
 deck.update({x:-10,z:-90});assert.equal(deck.stats().state,'idle');
 deck.update({x:-90,z:57});assert.equal(deck.stats().state,'loading');assert.ok(Object.values(slots).every(x=>x.fallback.visible));
 await at();assert.equal(deck.stats().state,'ready');
 assert.ok(Object.values(slots).every(x=>!x.fallback.visible));
 assert.equal(readout.emissiveIntensity,.27);
 deck.update({x:-90,z:57},true);assert.equal(readout.emissiveIntensity,.68);
 deck.update({x:-90,z:57},false);assert.equal(readout.emissiveIntensity,.27);
 assert.equal(downloads,1);
});
test('failed or incomplete assets never hide the playable legacy desk and radio',async()=>{
 for(const load of [async()=>{throw Error('offline');},async()=>new T.Scene()]){
  const {root,slots}=sceneWithAnchors();
  const deck=streamM01Dispatch(root,slots,{load});
  deck.update({x:-90,z:57});await at();
  assert.equal(deck.stats().state,'fallback');
  assert.ok(Object.values(slots).every(x=>x.fallback.visible));
 }
});
