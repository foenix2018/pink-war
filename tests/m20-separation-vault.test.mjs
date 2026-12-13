import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import * as L from '../dist/m20-layout.js';
import {separationProfile,buildSeparationStructure} from '../dist/m20-separation-vault.js';

const r=L.ROOMS.find(p=>p.id==='sector-7');
test('the barrel roof sits on the old walls and rises 5 m at the crest',()=>{
 for(const z of [-1,-.77,0,.50,1]){
  const a=separationProfile(r,-1,z),b=separationProfile(r,1,z),c=separationProfile(r,0,z);
  assert.equal(a[0],r.x-r.w/2);assert.equal(b[0],r.x+r.w/2);
  assert.equal(a[1],r.height+r.h-.03);assert.equal(a[1],b[1]);
  assert.ok(c[1]-a[1]>4.25&&c[1]-a[1]<=5);
 }
});
function build(compact){
 const root=new T.Group(),mats=Object.fromEntries(['dark','steel','ceramic','pinkPanel','copper','bunker'].map(k=>[k,new T.MeshStandardMaterial()]));
 const requested=[];
 const model=buildSeparationStructure(T,root,L,mats,{compact,light:(...args)=>{const src={intensity:args[4]};requested.push(src);return src;}});
 return {root,model,requested};
}
test('mobile structure is batched, stays above the physical corridor, and respects egress posts',()=>{
 const {root,model}=build(true);
 assert.equal(root.children.length,8);
 const cassette=root.children.find(x=>x.name.endsWith('bunker')).geometry.attributes.position;
 for(let i=0;i<cassette.count;i++){
  assert.ok(cassette.getZ(i)<-76&&cassette.getZ(i)>-103);
  assert.ok(Math.abs(cassette.getX(i)-105)>3.96);
 }
 assert.equal(model.ribs,7);assert.equal(model.canopySupports,4);assert.ok(model.triangles<3500);
 const roof=[];
 for(const m of root.children){
  const pos=m.geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);assert.ok([x,y,z].every(Number.isFinite));
   assert.ok(y>16.90);
   if(z<-74){assert.ok(Math.abs(x-105)<=L.EGRESS_CANOPY_HALF_SPAN+.54);roof.push(z);}
   else assert.ok(Math.abs(x-105)<=18);
  }
 }
 assert.ok(Math.min(...roof)<-106);assert.ok(Math.max(...roof)>-75);
 assert.equal(L.STRUCTURE_POSTS.filter(p=>p.id.startsWith('post-link-7')).length,8);
 for(let z=-68;z>=-113;z--)assert.equal(L.groundSample(105,z),12);
 model.dispose();assert.equal(root.children.length,0);
});
test('only the room guide lights dim; the route remains lit by amber fixed markers',()=>{
 const {model,root,requested}=build(false),pink=root.children.find(x=>x.name.endsWith('separationInk')),amber=root.children.find(x=>x.name.endsWith('egressAmber'));
 assert.ok(pink&&amber);assert.equal(model.triangles>1900,true);assert.ok(requested.length>0);
 const before=amber.material.emissiveIntensity;
 model.update(false);const open=pink.material.emissiveIntensity;assert.equal(model.quiet,false);
 model.update(true);assert.equal(model.quiet,true);assert.ok(pink.material.emissiveIntensity<open*.15);assert.equal(amber.material.emissiveIntensity,before);
 assert.ok(requested.every(x=>x.intensity<12));
 model.update(false);assert.equal(pink.material.emissiveIntensity,open);
 model.dispose();
});
