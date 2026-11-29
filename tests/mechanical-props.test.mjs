import test from 'node:test';
import assert from 'node:assert/strict';
import {dressMechanical} from '../dist/mechanical-props.js';
for(const material of ['gate','medbed','generator','transformer'])test(material+' creates distinct finite component geometry',()=>{
 const p={x:0,y:0,z:0,w:3.3,d:2.7,h:2.5,material};
 function run(compact){const components=[];assert.equal(dressMechanical(p,{compact,box:(...a)=>components.push(['box',...a]),cyl:(...a)=>components.push(['cyl',...a]),beam:(...a)=>components.push(['beam',...a])}),true);return components;}
 const high=run(false),low=run(true);assert.ok(high.length>15);assert.ok(low.length<=high.length);
 for(const [kind,...a] of high){if(kind==='beam'){assert.ok([...a[0],...a[1],a[2]].every(Number.isFinite));assert.ok(a[2]>0);}else{const n=kind==='box'?6:5;assert.ok(a.slice(0,n).every(Number.isFinite));assert.ok(a.slice(3,n).every(v=>v>0));}}
});
test('unknown types remain on their authored rendering path',()=>assert.equal(dressMechanical({material:'rack'},{}),false));
