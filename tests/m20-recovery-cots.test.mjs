import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const raw=read(new URL('../dist/assets/m20/refuge-lit-camp-blender.pwm.gz',import.meta.url));
test('Cot geometry fits the stock recovery furniture colliders and loading budget',()=>{
 const b=gunzipSync(raw);assert.equal(b.toString('ascii',0,4),'PWM1');
 const length=b.readUInt32LE(4),meta=JSON.parse(b.toString('utf8',8,8+length));
 assert.equal((8+length)%4,0); assert.ok(raw.length<42000);
 assert.ok(meta.min[0]>-1.095&&meta.max[0]<1.095&&meta.min[2]>-.36&&meta.max[2]<.36);
 assert.ok(meta.min[1]>=0&&meta.max[1]<.77);
 assert.ok(meta.primitives.reduce((t,p)=>t+p.indices/3,0)<4200);
 for(const p of meta.primitives){
  assert.ok(['steel','slate','paper','tan','dark'].includes(p.material));
  assert.ok(p.position+p.vertices*6+8+length<b.length);
 }
});
test('Only the two units with the stock camp-bed ID type use the new geometry',()=>{
 const s=read(new URL('../dist/m20-refuge-recovery.js',import.meta.url),'utf8');
 assert.equal([...s.matchAll(/model:'lit-camp'/g)].length,2);
 assert.match(s,/p\.model==='lit-camp'\?'\.\/assets\/m20\/refuge-lit-camp-blender\.pwm\.gz':'\.\/assets\/m20\/refuge-'\+p\.model\+'\.pwm\.gz'/);
 assert.match(s,/hx:p\.w\/2,hz:p\.d\/2,height:p\.h/);
});
