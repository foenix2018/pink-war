import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m13-layout.js';
import {BIO_FLOOR_265,createQuartz265} from '../dist/m13-sol-bio-v265.js';
import {technicalBounds} from '../dist/campaign-technical-floor.js';

test('Blender floor replaces precisely the original interior bounds, not the apron or thresholds',()=>{
 const room=L.ROOMS.find(r=>r.id==='bio'), b=technicalBounds(room);
 assert.deepEqual(b,{x1:18,x2:62,z1:19,z2:49});
 assert.deepEqual({...b,y:8},BIO_FLOOR_265);
 for(const profile of ['','-compact']){
  const buf=readFileSync(new URL('../dist/assets/m13/refit265/sol-biolab-v265'+profile+'.glb.gz',import.meta.url));
  assert.ok(buf.length<8500);
  const glb=gunzipSync(buf);const n=glb.readUInt32LE(12);const model=JSON.parse(glb.toString('utf8',20,20+n));
  const surfaces=new Set();let base=false;
  for(const p of model.meshes.flatMap(m=>m.primitives)){
   const a=model.accessors[p.attributes.POSITION],name=model.materials[p.material].name;
   surfaces.add(name);
   assert.ok(p.attributes.TEXCOORD_0!==undefined&&p.attributes.COLOR_0!==undefined);
   assert.ok(a.min[0]>=18&&a.max[0]<=62&&a.min[2]>=19&&a.max[2]<=49);
   assert.ok(a.min[1]>=8&&a.max[1]<8.014);
   if(/Joints/.test(name)){
    assert.equal(a.min[0],18);assert.equal(a.max[0],62);assert.equal(a.min[2],19);assert.equal(a.max[2],49);
    base=true;
   }
  }
  assert.ok(base&&surfaces.size===6);
 }
});
test('new floor texture is neutral, patterned and cheap enough for the compact browser path',()=>{
 const a=createQuartz265(T,true),d=a.image.data;
 assert.equal(d.length,65536);
 assert.ok(new Set(d).size>55);
 for(let i=0;i<d.length;i+=4)assert.ok(d[i+2]-d[i]===3);
 a.dispose();
});
