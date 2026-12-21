import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {loadDawnTerraceDeck} from '../dist/m20-aube-terrasse-complete.js';
const source=read(new URL('../dist/m20-dawn-terrace.js',import.meta.url),'utf8');
test('A single lightweight batch covers the whole stock terrace, not the route or the drop',()=>{
 const b=read(new URL('../dist/assets/m20/aube-terrasse-complete.glb',import.meta.url));
 const j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12))),p=j.meshes[0].primitives[0],a=j.accessors[p.attributes.POSITION];
 assert.equal(j.meshes.length,1);assert.equal(j.meshes[0].primitives.length,1);
 assert.ok(a.min[0]>-22&&a.max[0]<22&&a.min[1]>.039&&a.max[1]<.074&&a.min[2]>-22&&a.max[2]<22);
 assert.ok(a.min[0]<-21.42&&a.max[0]>21.42&&a.min[2]<-21.42&&a.max[2]>21.42);
 assert.ok(p.attributes.COLOR_0!==undefined&&b.length<540000);
});
test('Both new furniture models fit the exact plan collision dimensions and old plant height',()=>{
 for(const [name,w,d,h] of [['banc',2.224,.690,.87],['bac',2.78,.804,.44]]){
  const packed=read(new URL('../dist/assets/m20/aube-'+name+'-terrasse.pwm.gz',import.meta.url)),b=gunzipSync(packed),len=b.readUInt32LE(4);
  const j=JSON.parse(b.toString('utf8',8,8+len));assert.equal(b.toString('ascii',0,4),'PWM1');
  assert.ok(j.min[0]>-w/2&&j.max[0]<w/2&&j.min[1]>=0&&j.max[1]<h&&j.min[2]>-d/2&&j.max[2]<d/2);
  assert.ok(packed.length<42000&&j.primitives.reduce((t,p)=>t+p.indices/3,0)<4200);
  assert.ok(j.primitives.every(p=>['steel','dark','tan','slate','paper'].includes(p.material)));
 }
 assert.match(source,/plantLoader\?loadDawnPlanting/);
 assert.match(source,/hx:p.w\/2,hz:p.d\/2,height:p.h/);
});
test('Stock paving is kept if the new deck asset is unavailable',async()=>{
 const stock={visible:true};
 const kit=loadDawnTerraceDeck({}, {id:'sector-8',w:44,d:44,x:105,z:-130,height:12},stock,{loadAsync:()=>Promise.reject(Error('offline'))});
 assert.equal(await kit.ready,false); assert.equal(stock.visible,true);
 assert.equal(loadDawnTerraceDeck({}, {id:'sector-7',w:36,d:36},stock,{}),null);
});
