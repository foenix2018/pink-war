import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {M06_N08_TERMINAL as D,createM06N08Archive} from '../dist/m06-n08-archive.js';
import {buildCollisions,INTERACTIONS} from '../dist/m06-layout.js';

test('N-08 archive keeps the original terminal and reading point, with only a floor-level connection behind it',()=>{
 const o=buildCollisions().find(x=>x.archive==='n08'),p=INTERACTIONS.find(x=>x.id==='noyau');
 assert.deepEqual([o.x,o.z,o.hx,o.hz,o.height],[0,-63.4,.8,.6,1.1]);
 assert.deepEqual([p.x,p.z,p.log],[0,-61.4,'journal-n08']);
 assert.ok(Math.hypot(p.x-o.x,p.z-o.z)<p.radius);
 const M=Object.fromEntries(['steel','dark','graphite','black','oxidised'].map(id=>[id,new T.MeshStandardMaterial()]));
 for(const low of [true,false]){
  const m=createM06N08Archive(T,new T.Group(),M,{low});
  m.setState(false,false);
  assert.equal(m.root.userData.archiveState,'locked');
  const normal=m.drawer.position.z;
  m.setState(false,true);
  assert.equal(m.root.userData.archiveState,'available');
  m.setState(true,false);
  assert.equal(m.root.userData.archiveState,'read');
  assert.ok(m.drawer.position.z>normal);
  const clip=new T.Box3().setFromObject(m.root);
  assert.ok(clip.min.y>=-.008&&clip.min.y<.006);
  assert.ok(clip.max.y<=D.height+.025,JSON.stringify(clip));
  assert.ok(clip.min.x>=D.x-D.hx-.008&&clip.max.x<=D.x+D.hx+.008);
  assert.ok(clip.max.z<=D.z+D.hz+.008,JSON.stringify(clip));
  m.root.updateMatrixWorld(true);
  m.root.traverse(n=>{
    if(!n.isMesh)return;
    const pos=n.geometry.attributes.position, v=new T.Vector3();
    for(let i=0;i<pos.count;i++){
      v.fromBufferAttribute(pos,i).applyMatrix4(n.matrixWorld);
      if(v.z<D.z-D.hz-.008)assert.ok(v.y<.15, v.toArray());
    }
  });
 }
});
