import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {attachStaseBridge275} from '../dist/m13-passerelle-stase-v275.js';

const mats=()=>Object.fromEntries(['wornFloor','steel','dark'].map(n=>[n,new T.MeshStandardMaterial()]));
const local=async url=>({ok:true,arrayBuffer:async()=>Uint8Array.from(readFileSync(url)).buffer});
test('Both new profiles share four original draw batches and keep cables and lids out of walking lane',async()=>{
 const report=[];
 for(const compact of [true,false]){
  const group=new T.Group();const a=attachStaseBridge275(T,group,8,mats(),{compact,fetchImpl:local});
  assert.equal(await a.ready,true);const s=a.stats();report.push(s);
  assert.equal(s.revision,276);assert.equal(s.batches,4);assert.ok(s.bytes<18000);
  let facesInLane=0,lids=0,raised=0;
  group.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.getAttribute('position');
   for(let i=0;i<p.count;i++){
    const [x,y,z]=[p.getX(i),p.getY(i),p.getZ(i)];
    if(Math.abs(x)<1.645)assert.ok(y<.03);
    if(y>.063){assert.ok(Math.abs(x)>2.98);raised++;}
    if(y>.0259&&y<.0271&&Math.abs(x)>1.65&&Math.abs(x)<2.52)lids++;
    if(Math.abs(x)<1.645&&y<.02)facesInLane++;
    assert.ok(Math.abs(x)<3.502&&y<.33&&Math.abs(z)<11.251);
   }
  });
  assert.ok(lids>=16&&raised>100&&facesInLane>=10);a.dispose();
 }
 assert.ok(report[0].triangles<report[1].triangles&&report[0].bytes<report[1].bytes);
});
test('If the network model is unavailable the validated bridge stays usable and lit',async()=>{
 const group=new T.Group();const seen=[];
 const a=attachStaseBridge275(T,group,8,mats(),{compact:true,fetchImpl:async url=>{
  seen.push(url.href);return url.href.includes('refit276')?{ok:false}:local(url);
 }});
 assert.equal(await a.ready,true);assert.equal(a.stats().revision,275);assert.equal(seen.length,2);a.dispose();
});
