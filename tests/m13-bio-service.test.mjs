import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {WALLS,Y} from '../dist/m13-layout.js';
import {CONTAINMENT_ROWS} from '../dist/m13-containment.js';
import {BIO_SERVICE_BAYS,BIO_SERVICE_URL,createM13BioService} from '../dist/m13-bio-service.js';

const mats=()=>Object.fromEntries(['steel','dark','rust'].map(id=>[id,new T.MeshStandardMaterial()]));

test('BIO-LAB service panels occupy the two actual rear walls and feed both collector lines overhead',async()=>{
 const root=new T.Group(),bytes=readFileSync(BIO_SERVICE_URL);
 const a=createM13BioService(T,root,mats(),{fetchImpl:async()=>new Response(bytes)});
 assert.equal(await a.ready,true);
 assert.deepEqual(a.stats(),{mode:'blender',triangles:3672,bytes:bytes.length,batches:6});
 const row=CONTAINMENT_ROWS.find(r=>r.id==='bio'),p=new T.Vector3(),m=new T.Matrix4(),hits=new Set();
 for(const mesh of root.children[0].children){
  assert.equal(mesh.count,2);
  for(const [i,b] of BIO_SERVICE_BAYS.entries()){
   const wall=WALLS.find(w=>w.z===b.z&&w.x===b.x&&w.id.startsWith('bio-ns'));
   assert.ok(wall);
   mesh.getMatrixAt(i,m);
   const coords=mesh.geometry.attributes.position;
   for(let j=0;j<coords.count;j++){
    p.fromBufferAttribute(coords,j).applyMatrix4(m);
    assert.ok(Math.abs(p.x-wall.x)<wall.w/2-.2);
    assert.ok(p.y>=Y&&p.y<=Y+9.04);
    if(p.y<Y+5)assert.ok(p.z<=b.z+.54,'panel stays against the wall under the overhead run');
    for(const dir of [-1,1])if(Math.abs(p.z-(row.z-.28+dir*.26))<.03&&Math.abs(p.y-(Y+row.feed))<.10)hits.add(i+'/'+dir);
   }
  }
 }
 assert.equal(hits.size,4);
 a.dispose();assert.equal(root.children.length,0);
 const b=createM13BioService(T,root,mats(),{fetchImpl:async()=>new Response(null,{status:404})});
 assert.equal(await b.ready,false);assert.equal(b.stats().mode,'native-wall');b.dispose();
});
