import test from 'node:test';
import assert from 'node:assert/strict';
import {applyBakedWesternRidge as apply} from '../dist/m20-blender-strata.js';
for(const compact of [false,true])test('Baked western Vesper ridge keeps footing, dawn saddle and topology ('+(compact?'compact':'full')+')',()=>{
 const W=compact?128:188,H=compact?14:20,pos=[],color=[],idx=[1,2,3],uv=[4,5];
 for(let r=0;r<H;r++)for(let i=0;i<W;i++){
  const t=r/(H-1),a=i/W*Math.PI*2,c=Math.cos(a),s=Math.sin(a),distance=(190+174*t)/Math.max(Math.abs(c),Math.abs(s));
  pos.push(distance*c,9,distance*s);color.push(.6,.64,.68);
 }
 const loaded={pos:[...pos],color:[...color],idx,uv};
 assert.equal(apply(loaded,{compact}),loaded);
 let changed=0,amplitude=0;
 for(let i=0;i<pos.length;i+=3){
  const [x,y,z]=pos.slice(i,i+3);
  assert.equal(loaded.pos[i],x); assert.equal(loaded.pos[i+2],z);
  if(loaded.pos[i+1]!==y||loaded.color.slice(i,i+3).some((c,k)=>c!==color[i+k])){
   changed++;
   assert.ok(x< -212&&z>44&&z<291);
   assert.ok(Math.max(Math.abs(x),Math.abs(z))>208&&Math.max(Math.abs(x),Math.abs(z))<347);
   amplitude=Math.max(amplitude,Math.abs(loaded.pos[i+1]-y));
  }
 }
 assert.ok(changed>40&&amplitude>5&&amplitude<22);
 assert.deepEqual(loaded.idx,[1,2,3]);assert.deepEqual(loaded.uv,[4,5]);
});
test('Western unknown geometry topology keeps stock vertices intact',()=>{
 let a={pos:[0,0,0],color:[.6,.6,.6]};assert.deepEqual(apply(structuredClone(a)),a);
});
