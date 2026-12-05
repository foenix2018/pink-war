import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {RESONANCE_DOME as D,resonanceDomeNode,resonanceDomeSurface,createResonanceDomeGeometry} from '../dist/m12-refuge-dome.js';
test('the dome crown is raised without moving a single base connection',()=>{
 const rim=D.r*Math.cos(D.maxTheta),n=32;
 for(let i=0;i<n;i++){
  const [x,y,z]=resonanceDomeNode(i,8,n,8);
  assert.ok(Math.abs(y-(D.y+rim))<1e-8);
  assert.ok(Math.abs(Math.hypot(x-D.x,z-D.z)-D.r*Math.sin(D.maxTheta))<1e-8);
 }
 assert.ok(resonanceDomeSurface(D.x,D.z)>D.y+D.r+3.7);
 assert.ok(resonanceDomeSurface(D.x,D.z-6)>resonanceDomeSurface(D.x,D.z+6));
});
test('all steel nodes and header anchors meet the same glass skin, with unchanged topology',()=>{
 const s=32,r=8,g=createResonanceDomeGeometry(T,s,r),p=g.attributes.position;
 assert.equal(g.index.count,new T.SphereGeometry(D.r,s,r,0,Math.PI*2,0,D.maxTheta).index.count);
 for(let j=0;j<=r;j++)for(let i=0;i<s;i++){
  const [x,y,z]=resonanceDomeNode(i,j,s,r),col=(s/2-i+s)%s,k=j*(s+1)+col;
  assert.ok(Math.abs(p.getX(k)+D.x-x)<2e-6&&Math.abs(p.getY(k)+D.y-y)<2e-6&&Math.abs(p.getZ(k)+D.z-z)<2e-6);
  assert.ok(Math.abs(resonanceDomeSurface(x,z)-y)<2e-6);
 }
});
