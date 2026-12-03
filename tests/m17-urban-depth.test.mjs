import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {FLOORS,groundSample} from '../dist/m17-layout.js';
import {UPRISING_SKY,paintUrbanDepth,paintRuinedRoof,urbanSeamPlan} from '../dist/m17-urban-depth.js';
test('the streets receive dock-level details between, not across, the squares',()=>{
 const seams=urbanSeamPlan();assert.ok(seams.length>=20);
 for(const d of seams){
  assert.ok(FLOORS.every(f=>d.x<=f.x1-2||d.x>=f.x2+2||d.z<=f.z1-2||d.z>=f.z2+2));
  assert.ok(Number.isFinite(groundSample(d.x,d.z)));
 }
});
test('facade and roof kit remains static and the evening photograph stays compact',()=>{
 let parts=0;const hit=()=>parts++;const s=paintUrbanDepth({box:hit,beam:hit,inst:hit},{compact:true});
 assert.equal(s.pieces,parts);assert.ok(s.wallBays>=65&&s.roadSeams>=40&&s.sidewalkBays>=65);
 paintRuinedRoof({box:hit,beam:hit,cyl:hit,inst:hit},{x:-200,y:5,z:10,w:13,d:12,h:25,kind:2,front:1,compact:true});
 assert.ok(parts>s.pieces+10);
 const b=readFileSync(new URL('../dist/'+UPRISING_SKY.slice(2),import.meta.url));
 assert.equal(b.toString('ascii',8,12),'WEBP');assert.ok(b.length<28_000&&b.length>3000);
});
