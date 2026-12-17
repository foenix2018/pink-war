import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ridge06} from '../dist/campaign-massif-sculpt.js';
import {PLAY_HALF} from '../dist/m06-horizon.js';
import {attachM06Feeders,fetchM06Feeders,FOUNDRY_FEEDERS} from '../dist/m06-foundry-depth.js';

const encoded=readFileSync(new URL('../dist/assets/m06/models/feeders.glb.gz',import.meta.url));
test('the four Blender feeder shells are batched and remain outside the playable contour',async()=>{
 const root=new T.Group();
 const a=await fetchM06Feeders(async()=>new Response(encoded));
 const fallback=new T.MeshStandardMaterial({name:'common test material'});
 let reads=0;
 const modelCount=attachM06Feeders(T,a,root,{height:(x,z)=>{reads++;return x/20+z/55;}},{steel:fallback});
 assert.equal(reads,4);
 assert.equal(root.children.length,2);
 assert.equal(modelCount,2);
 const west=root.children.find(x=>new T.Box3().setFromObject(x).max.x<0),east=root.children.find(x=>new T.Box3().setFromObject(x).min.x>0);
 assert.ok(new T.Box3().setFromObject(west).max.x<-PLAY_HALF);
 assert.ok(new T.Box3().setFromObject(east).min.x>PLAY_HALF);
 for(const [i,p] of FOUNDRY_FEEDERS.entries()){
   const n=a.children.find(o=>o.name===`Feeder_${i}`);
   assert.equal(n.position.x,p.x);assert.equal(n.position.z,p.z);
   assert.equal(n.position.y,p.x/20+p.z/55);
 }
 assert.ok(encoded.length<90_000);
});
test('Blender dimensions stay synced to the scenery footprint and the foundation reaches the lowest terrain corner',()=>{
 const source=JSON.parse(readFileSync(new URL('../tools/blender/m06_feeder_dimensions.json',import.meta.url)));
 assert.deepEqual(source,FOUNDRY_FEEDERS);
 const horizonSource=readFileSync(new URL('../dist/m06-horizon.js',import.meta.url),'utf8');
 const h=Function('ridge06',horizonSource.slice(horizonSource.indexOf('const TAU'),horizonSource.indexOf('export function createFoundryHorizon')).replace('export const PLAY_HALF','const PLAY_HALF').replace(/export function /g,'function ')
  +'\nconst noise=makeNoise(606);\n'+horizonSource.slice(horizonSource.indexOf('  function height(x, z)'),horizonSource.indexOf('  const rings'))+'\nreturn height')(ridge06);
 const foundationBottom=-7.40;

 for(const [x,z,w,d] of FOUNDRY_FEEDERS.map(({x,z,w,d})=>[x,z,w,d])){
  const downhillReach=Math.abs(x)-(w/2+2.35);
  assert.ok(downhillReach>PLAY_HALF);
  for(const a of [-1,1])for(const b of [-1,1]){
   const lowerGround=h(x+a*(w/2+.8),z+b*(d/2+.8));
   assert.ok(h(x,z)+foundationBottom+.1<lowerGround, 'Foundation below each actual terrain corner');
  }
 }
});
test('failed or incomplete assets keep the independent old-art fallback',async()=>{
 await assert.rejects(fetchM06Feeders(async()=>new Response('',{status:404})),/404/);
 const root=new T.Group();
 assert.equal(attachM06Feeders(T,new T.Group(),root,{},{}),0);
 assert.equal(root.children.length,0);
});
