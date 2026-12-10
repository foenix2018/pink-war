import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ANNEX_PROPS,ANNEXES,RAMPS,buildCollisions} from '../dist/m13-layout.js';
import {TRANSFER_URL,isM13TransferFixture,createM13Transfer} from '../dist/m13-transfer.js';
import {tuckRockBelowWalkways} from '../dist/m13-rock-clearance.js';
import {shadowsEnabled,setShadowsEnabled} from '../dist/shadow-options.js';

test('Blender transfer equipment stays in the four existing footprints and indicates only existing objectives',async()=>{
 const root=new T.Group(),raw=readFileSync(TRANSFER_URL),by=ANNEX_PROPS.filter(s=>isM13TransferFixture(s.id)),cols=buildCollisions();
 const mats=Object.fromEntries(['dark','steel','rust'].map(k=>[k,new T.MeshStandardMaterial()]));
 const a=createM13Transfer(T,root,mats,ANNEX_PROPS,{fetchImpl:async()=>new Response(raw)});
 assert.ok(await a.ready);
 assert.equal(a.stats().triangles,6476);assert.equal(a.stats().batches,11);
 assert.equal(by.length,4);for(const s of by)assert.ok(cols.some(c=>c.kind===s.id&&c.hx===s.w/2&&c.hz===s.d/2));
 const m=new T.Matrix4(),v=new T.Vector3();
 for(const mesh of root.children[0].children.filter(o=>o.name.includes(' / ')&&!o.name.startsWith('Ombres'))){
  const k=mesh.name.split(' / ')[0],sites=by.filter(s=>s.id.includes(k==='cab'?'-cab-':'-machine-'));
  for(const [i,s] of sites.entries()){
   mesh.getMatrixAt(i,m);
   const p=mesh.geometry.attributes.position;
   for(let j=0;j<p.count;j++){
    v.fromBufferAttribute(p,j).applyMatrix4(m);
    assert.ok(Math.abs(v.x-s.x)<=s.w/2+.001&&Math.abs(v.z-s.z)<=s.d/2+.001);
    assert.ok(v.y>=s.y-.001&&v.y<=s.y+s.h+.001);
   }
  }
 }
 a.update(['bio']);assert.equal(a.stats().state,'veille');
 a.update(['research']);assert.equal(a.stats().state,'analyse');
 a.update(['research-data']);assert.equal(a.stats().state,'protocole');
 const old=shadowsEnabled();
 try{setShadowsEnabled(false);assert.equal(a.stats().shadows,0);setShadowsEnabled(true);assert.equal(a.stats().shadows,4);}
 finally{setShadowsEnabled(old);a.dispose();}
 assert.equal(root.children.length,0);
});
test('rock scatter is held below both the low lab and its sloped approach, not the horizon',()=>{
 const lab=ANNEXES.find(a=>a.id==='research'),r=RAMPS.find(a=>a.id==='r-research');
 for(const site of [{x:109,z:39},{x:80,z:36},{x:115,z:40}]){
  const y=tuckRockBelowWalkways({...site,y:-16,sx:7,sy:21,sz:9},[lab,r]);assert.ok(y+21*1.26<=2.3+.001);
 }
 assert.equal(tuckRockBelowWalkways({x:200,y:-16,z:100,sx:7,sy:21,sz:9},[lab,r]),-16);
});
