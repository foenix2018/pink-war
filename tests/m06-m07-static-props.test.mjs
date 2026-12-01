import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {DRESSING} from '../dist/m06-layout.js';
import {createFoundryContainerStack} from '../dist/m06-dressing.js';
import {createFunctionalProp} from '../dist/functional-props.js';
import {fitStaticProp} from '../dist/static-prop-fit.js';
const mats=Object.fromEntries('steel dark graphite rust paintedMetal wood yellow'.split(' ').map(k=>[k,new T.MeshStandardMaterial()]));
const near=(a,b)=>assert.ok(Math.abs(a-b)<.002,a+' vs '+b);
function bounds(g,x,y,z,w,d,h){
 const b=new T.Box3().setFromObject(g);
 for(const [k,min,max] of [['x',x-w/2,x+w/2],['y',y,y+h],['z',z-d/2,z+d/2]]){
  near(b.min[k],min);near(b.max[k],max);
 }
}
test('M06 all ISO stacks retain original footprint and height',()=>{
 const stacks=DRESSING.filter(o=>o.kind==='container-stack');assert.ok(stacks.length>0&&stacks.length<=7);
 for(const low of [true,false])for(const o of stacks){
  const g=createFoundryContainerStack(T,o,mats,low);assert.equal(g.children.length,2);
  bounds(g,o.x,0,o.z,2*o.hx,2*o.hz,o.height);
 }
});
test('M07 cargo remains grounded and fitted in original crate envelope',()=>{
 for(const low of [true,false]){
  const p=createFunctionalProp(T,'crate-stack',{w:1.4,d:1.4,h:1.1,low,compact:true,M:mats});
  bounds(fitStaticProp(T,p,{x:38,y:3.1,z:22,w:1.4,d:1.4,h:1.1},'medical'),38,3.1,22,1.4,1.4,1.1);
 }
});
