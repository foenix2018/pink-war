import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {Assembly} from '../dist/geo.js';
import {ENCLAVE_STACKS,ENCLAVE_BARRELS,ENCLAVE_SACKS,enclaveLifeSolids} from '../dist/m02-life-layout.js';
import {addMarketCrate,addMarketDrum,addMarketSack} from '../dist/m02-market-cargo.js';

const M=Object.fromEntries(['crate','crateDark','barrel','rust','steel','sack'].map(n=>[n,new T.MeshStandardMaterial()]));
const solids=enclaveLifeSolids();
const boxFor=(x,z)=>solids.find(o=>o.x===x && o.z===z);
function check(b,x,z,epsilon=.002){
 const o=boxFor(x,z),g=new T.Group();b.build(g);
 const bb=new T.Box3().setFromObject(g);
 assert.ok(bb.min.x>=x-o.hx-epsilon && bb.max.x<=x+o.hx+epsilon,JSON.stringify(bb));
 assert.ok(bb.min.z>=z-o.hz-epsilon && bb.max.z<=z+o.hz+epsilon,JSON.stringify(bb));
 assert.ok(Math.abs(bb.min.y)<.003 && bb.max.y<=o.height+epsilon,JSON.stringify(bb));
 assert.ok(bb.max.y>o.height-.045,JSON.stringify(bb));
 return g.children.reduce((sum,m)=>sum+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0);
}
test('crate stacks bear on their runners and stay within the shared footprints',()=>{
 for(const [x,z,n,yaw] of ENCLAVE_STACKS){
  const b=new Assembly();
  for(let k=0;k<n;k++)addMarketCrate(T,b,M,{x:x+(k%2?.06:-.05),z,y:k*.46,yaw:yaw+(k%3)*.12,dark:k%2===1,low:true});
  assert.ok(check(b,x,z)<n*275);
 }
});
test('drums and compressed sacks remain grounded; low uses fewer triangles',()=>{
 for(const [x,z] of ENCLAVE_BARRELS){
  const counts=[true,false].map(low=>{const b=new Assembly();addMarketDrum(T,b,M,{x,z,low});return check(b,x,z);});
  assert.ok(counts[0]<counts[1] && counts[0]<570,counts);
 }
 for(const [x,z] of ENCLAVE_SACKS){
  const counts=[true,false].map(low=>{const b=new Assembly();
   addMarketSack(T,b,M,{x,z,y:0,yaw:.3,upper:false,low});
   addMarketSack(T,b,M,{x:x+.03,z:z-.02,y:.30,yaw:-.2,upper:true,low});
   return check(b,x,z);
  });
  assert.ok(counts[0]<counts[1] && counts[0]<550,counts);
 }
});
