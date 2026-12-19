import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {westBankMask,westBankSente,makeWestBankTrack,attachWestBankSente} from '../dist/m07-west-bank-approach.js';

test('west bank mask stays clear of the main ford, water, depot and opposite bank',()=>{
 for(const [x,z] of [[-32,5],[-39,13],[-17,-10],[2,-18],[-34,-31]])assert.equal(westBankMask(x,z),0);
 for(const z of [-24,-21,-17,-10,-6])assert.ok(westBankMask(westBankSente(z),z)>.8);
});
test('track samples the rendered ground and faces upward at all vertices',()=>{
 const surface=(x,z)=>3+.075*x-.018*z;
 for(const low of [true,false]){
  const g=makeWestBankTrack(T,surface,{low}),p=g.attributes.position,n=g.attributes.normal;
  for(let i=0;i<p.count;i++){
   const h=p.getY(i)-surface(p.getX(i),p.getZ(i));
   assert.ok(h>=.004 && h<=.028);
   assert.ok(n.getY(i)>.85);
  }
  assert.equal(g.index.count,(low?37:53)*6*6);
 }
});
test('chips and sedge use one indexed mesh, track reuses the terrain material',()=>{
 const s=new T.Scene(),m=new T.MeshStandardMaterial({vertexColors:true});
 const a=attachWestBankSente(T,s,()=>3,()=>1.4,m,{low:true});
 assert.equal(s.children.length,2);
 m.map=new T.Texture();a.track.onBeforeRender();assert.equal(a.track.material.map,m.map);assert.equal(a.track.geometry.attributes.color.itemSize,4);
 const c=a.track.geometry.attributes.color;assert.equal(c.getW(0),0);assert.equal(c.getW(6),0);
 assert.ok(a.stats.total>=45&&a.stats.groups===1&&a.mesh.geometry.index);
 assert.equal(a.stats.features.reduce((n,x)=>n+x.count,0),a.mesh.geometry.index.count);
});
