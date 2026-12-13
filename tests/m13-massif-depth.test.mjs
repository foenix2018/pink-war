import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {WALLS,DECKS,ANNEXES,RAMPS} from '../dist/m13-layout.js';
import {MASSIF_SKY,massifRidgeGeometry,sculptMassifOutcrop,distantMassifHeight,massifFacadePlan,underdeckSupports,paintMassifDepth} from '../dist/m13-massif-depth.js';
test('rock pillars and crests are entirely outside the built routes',()=>{
 const g=massifRidgeGeometry(T),p=g.getAttribute('position');
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i);
  assert.ok([...DECKS,...ANNEXES,...RAMPS].every(f=>x<f.x1||x>f.x2||z<f.z1||z>f.z2));
 }
 assert.ok(g.index.count<13000);g.dispose();
});
test('every cladding segment fits one real wall and every appui is tied to a deck',()=>{
 for(const b of massifFacadePlan({compact:true})){
  const r=WALLS.find(w=>w.id===b.wall);assert.ok(r);
  assert.ok(Math.abs(b.centre)+b.span*.5<=(b.along?r.w:r.d)/2);
 }
 for(const s of underdeckSupports()){
  const f=[...DECKS,...ANNEXES].find(a=>a.id===s.id);assert.ok(f);
  assert.equal(s.y,f.height);assert.ok(s.x>f.x1&&s.x<f.x2);assert.equal(s.z,f.z2);
 }
});
test('geometry only: all static details are counted and the sky is compact',()=>{
 let parts=0;const hit=()=>parts++;const s=paintMassifDepth({box:hit,beam:hit,inst:hit},{compact:true});
 assert.equal(s.parts,parts);assert.ok(s.facadeBays>55&&s.supports>28);assert.equal(s.roofVents,6);
 const b=readFileSync(new URL('../dist/'+MASSIF_SKY.slice(2),import.meta.url));
 assert.equal(b.toString('ascii',8,12),'WEBP');assert.ok(b.length<28_000&&b.length>3000);
});

test('two distant ridgelines form continuous terrain with one bounded draw',()=>{
 const g=massifRidgeGeometry(T),s=g.userData.relief,p=g.attributes.position,c=g.attributes.color;
 assert.equal(s.layers,2);
 assert.equal(s.draws,1);
 assert.equal(s.vertices,p.count);
 assert.equal(s.triangles,g.index.count/3);
 const mobile=massifRidgeGeometry(T,{low:true});
 assert.ok(mobile.index.count<7400 && mobile.index.count<g.index.count*.58);
 mobile.dispose();
 const maxHeight=Math.max(...Array.from({length:p.count},(_,i)=>p.getY(i)));
 assert.ok(maxHeight>55&&maxHeight<115);
 for(let i=0;i<p.count;i++){
  assert.ok(p.getZ(i)<-127);
  assert.ok([c.getX(i),c.getY(i),c.getZ(i)].every(v=>v>0&&v<.5));
 }
 // Neither edge of the near landform ends in a vertical cliff curtain.
 let edges=0;
 for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i))>260){edges++;assert.ok(p.getY(i)<15);}
 assert.ok(edges>14);
 g.dispose();
});
test('outcrop sculpture respects the conservative walkway clearance radius in both profiles',()=>{
 for(const profile of [false,true]){
  const g=sculptMassifOutcrop(T,profile),{position:p,normal:n}=g.attributes;
  for(let i=0;i<p.count;i++){
   assert.ok(Math.max(Math.abs(p.getX(i)),Math.abs(p.getY(i)),Math.abs(p.getZ(i)))<=1.26);
   assert.ok(Math.abs(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))-1)<.001);
  }
  g.dispose();
 }
});
test('the textured distant terrain returns below water at every open mesh edge',()=>{
 for(let z=-130;z<=130;z+=2)for(const x of [-325,325])assert.equal(distantMassifHeight(x,z),-14);
 for(let x=-325;x<=325;x+=5)for(const z of [-130,130])assert.equal(distantMassifHeight(x,z),-14);
 assert.ok(distantMassifHeight(0,0)>10);
 for(let x=-325;x<325;x+=2)assert.ok(Math.abs(distantMassifHeight(x,0)-distantMassifHeight(x+2,0))<6);
});
