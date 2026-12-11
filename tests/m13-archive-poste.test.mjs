import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {DETAIL_PROPS,OBJECTIVE_STATIONS,Y} from '../dist/m13-layout.js';
import {createM13ArchivePost,isM13ArchivePost} from '../dist/m13-archive-poste.js';

const asset=await readFile(new URL('../dist/assets/m13/archive-poste.pwm.gz',import.meta.url));
const fixtures=DETAIL_PROPS.filter(s=>isM13ArchivePost(s.id));
function setup(ok=true){
 const lights=[],root=new T.Group();
 const a=createM13ArchivePost(T,root,{dark:new T.MeshStandardMaterial(),steel:new T.MeshStandardMaterial()},DETAIL_PROPS,
 {fetchImpl:async()=>({ok,arrayBuffer:async()=>Uint8Array.from(asset).buffer}),
 light:(x,y,z,color,intensity)=>{const l={x,y,z,color,intensity};lights.push(l);return l;}});
 return {root,a,lights};
}
test('archives: the fitted desk and UPS never replace any of the three real objective stations',()=>{
 assert.deepEqual(fixtures.map(p=>p.id),['archive-console','archive-ups']);
 assert.deepEqual(OBJECTIVE_STATIONS.filter(p=>p.id.startsWith('archiv')).map(p=>[p.id,p.x,p.y,p.z]),
 [['archives',-38.45,8,17],['archive-backup',-38.45,8,5],['archive-exit',-38.45,8,20]]);
});
test('archives: Blender shells stay within the original clearance and the desktop display faces the aisle',async()=>{
 const {root,a,lights}=setup();
 assert.equal(await a.ready,true);const s=a.stats();
 assert.equal(s.mode,'blender');assert.equal(s.batches,11);assert.ok(s.bytes<30000);assert.ok(s.triangles<2700);
 root.updateMatrixWorld(true);
 for(const [kind,k] of [['desk',0],['ups',1]]){
  const f=fixtures[k],parts=root.children[0].children.filter(p=>p.name.startsWith(kind+' / ')),b=new T.Box3();
  for(const p of parts)b.union(new T.Box3().setFromObject(p));
  assert.ok(b.min.x>=f.x-f.w/2-.012);assert.ok(b.max.x<=f.x+f.w/2+.012);
  assert.ok(b.min.z>=f.z-f.d/2-.012);assert.ok(b.max.z<=f.z+f.d/2+.012);
  assert.ok(b.min.y>=Y-.012);assert.ok(b.max.y<=Y+f.h+.025);
 }
 const screen=root.getObjectByName('desk / screen');assert.equal(screen.rotation.y,Math.PI);
 assert.ok(lights[0].z<fixtures[0].z);
 a.dispose();assert.equal(root.children.length,0);assert.equal(lights[0].intensity,0);
});
test('archives: artwork failure does not alter the route or remove furniture',async()=>{
 const {a,lights}=setup(false);assert.equal(await a.ready,false);assert.equal(a.stats().batches,4);assert.equal(lights.length,0);a.dispose();
});
