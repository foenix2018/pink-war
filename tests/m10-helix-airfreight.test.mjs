import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {parsePWM} from '../dist/blender-models.js';
import * as L from '../dist/m10-layout.js';
import {linesFor} from '../dist/m10-story.js';
test('Blender freight uses all three unchanged colliders and leaves the arrival corridor clear',()=>{
 const freight=L.buildCollisions().filter(L.isHelixAirfreight);
 assert.equal(freight.length,3);
 const bytes=gunzipSync(readFileSync(new URL('../dist/assets/m10/helix-fret.pwm.gz',import.meta.url)));
 const model=parsePWM(T,bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
 assert.ok(bytes.length<175000);
 for(const box of freight){
  assert.equal(L.areaAt(box.x,box.z),'arrivee');
  assert.equal(L.createTraversal().height(box.x,box.z),0);
  assert.ok(box.x-box.hx>7);
  let picked=0;
  for(const p of model.primitives){
   const arr=p.geometry.getAttribute('position').array;
   for(let i=0;i<arr.length;i+=3){
    const [x,y,z]=[arr[i],arr[i+1],arr[i+2]];
    if(Math.abs(x-box.x)<=box.hx+.003&&Math.abs(z-box.z)<=box.hz+.003&&y>box.y+.13&&y<box.y+box.height-.04)picked++;
   }
  }
  assert.ok(picked>200,JSON.stringify(box));
 }
 for(const p of model.primitives)p.geometry.dispose();
 assert.match(linesFor('intro').map(x=>x.text).join(' '),/héliport de service/);
 assert.match(linesFor('confinement').map(x=>x.text).join(' '),/quai est/);
});
