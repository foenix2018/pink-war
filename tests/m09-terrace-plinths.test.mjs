import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {parsePWM} from '../dist/blender-models.js';
import {m09TerracePlinthPlan,shapeM09TerracePlinths} from '../dist/m09-terrace-plinths.js';

test('only the two botanical plinths are included, with every link direction reserved',()=>{
 const rows=m09TerracePlinthPlan();
 assert.deepEqual(rows.map(p=>p.id),['research','pavilion']);
 assert.ok(rows.every(v=>v.linkAngles.length>=2));
 assert.notEqual(rows[0].depth,rows[1].depth);
});

test('both baked tiers reshape only the middle seam and add no geometry or vertices',()=>{
 const plan=m09TerracePlinthPlan(),d=(a,b)=>Math.min((a-b+2*Math.PI)%(2*Math.PI),(b-a+2*Math.PI)%(2*Math.PI));
 for(const suffix of ['-low','']){
  const b=gunzipSync(readFileSync(new URL('../dist/assets/m09/gardens'+suffix+'.pwm.gz',import.meta.url)));
  const mesh=parsePWM(T,b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));
  const achieved=new Set();let total=0;
  for(const {geometry:g,material:m} of mesh.primitives){
   const p=g.attributes.position,c=p.count,index=g.index.count;
   if(m!=='facade'){assert.equal(shapeM09TerracePlinths(g,m),0);continue;}
   const xyz=p.array.slice(),k=shapeM09TerracePlinths(g,m);total+=k;
   assert.equal(p.count,c);assert.equal(g.index.count,index);
   for(let i=0;i<c;i++){
    const [x,y,z]=xyz.slice(i*3,i*3+3);
    if(x===p.getX(i)&&y===p.getY(i)&&z===p.getZ(i))continue;
    const owner=plan.find(a=>Math.abs(a.y-y-1)<.075&&Math.abs(Math.hypot(x-a.x,z-a.z)-a.r)<1.05);
    assert.ok(owner);
    assert.ok(owner.linkAngles.every(b=>d(Math.atan2(z-owner.z,x-owner.x),b)>.293));
    assert.ok(p.getY(i)<y&&p.getY(i)>owner.y-3);
    assert.ok(Math.hypot(p.getX(i)-owner.x,p.getZ(i)-owner.z)<owner.r-.50,'do not cover the original façade glazing');
    achieved.add(owner.id);
   }
  }
  assert.ok(total>100);assert.equal(achieved.size,2);
 }
});
