import test from 'node:test';
import assert from 'node:assert/strict';
import {renderLigne9UpperSpaces} from '../dist/m05-ceiling-spaces.js';
import {ROOMS,WATER} from '../dist/ligne9-layout.js';

test('Ligne 9 overheads stay clear of walkways and the tunnel water mark follows the real room',()=>{
 const seen=[];const count=renderLigne9UpperSpaces({},(...a)=>seen.push(a),{low:true});
 assert.equal(count,seen.length);assert.ok(count>100);
 const tunnel=ROOMS.find(r=>r.id==='tunnel');const pool=WATER.find(w=>w.id==='tunnel');
 const wet=seen.filter(a=>a[2]<2);
 assert.ok(wet.length>=4);
 for(const [_,x,y,z,w,h,d] of wet){
  assert.ok(x-w/2>=pool.x1&&x+w/2<=pool.x2);
  assert.ok(y+h<=pool.level+.004&&Math.min(Math.abs(z-tunnel.z1),Math.abs(z-tunnel.z2))<=.19&&d<=.02);
 }
 for(const [_,x,y,z,w,h,d] of seen.filter(a=>a[2]>2))assert.ok(y>2.85&&w>0&&h>0&&d>0,JSON.stringify([x,y,z,w,h,d]));
});
