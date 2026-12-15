import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {AREAS,DOORS,buildCollisions} from '../dist/m08-layout.js';
import {JANUS_SKY,JANUS_SKY_FALLBACK,SERVICE_SHEDS,FREIGHT_FRAMES,JANUS_TRENCH_DRAINS,janusWallBays,paintJanusDepth,installJanusSky} from '../dist/m08-janus-depth.js';
const walls=buildCollisions({open:DOORS.map(d=>d.id)});
test('JANUS freight silhouettes and their footprints stay outside playable areas',()=>{
 const outside=(x,z,hx,hz)=>AREAS.every(a=>x+hx<a.x1||x-hx>a.x2||z+hz<a.z1||z-hz>a.z2);
 for(const s of SERVICE_SHEDS)assert.ok(outside(s.x,s.z,s.halfX+.5,s.halfZ+.5));
 for(const f of FREIGHT_FRAMES)assert.ok(outside(f.x,f.z,f.span*.5+1.3,1.9));
});
test('JANUS weathered bays stay on solid spans, and drains stay flush on exterior floors',()=>{
 for(const b of janusWallBays(walls,true)){
  const axis=b.along?'x':'z',normal=b.along?'z':'x',h=b.along?'hx':'hz';
  const w=walls.find(w=>w.kind==='wall'&&w[normal]===b.axis&&Math.abs(w[axis]-b.centre)+(b.span+.12)/2<=w[h]+1e-8);
  assert.ok(w);assert.ok(b.base>=3.15);
 }
 for(const [x,z] of JANUS_TRENCH_DRAINS) assert.ok(AREAS.some(a=>!a.roof&&x>a.x1+1.35&&x<a.x2-1.35&&z>a.z1+.21&&z<a.z2-.21));
});
test('JANUS groups walls, far silhouettes and the quay viaduct by material',()=>{
 const M=new Proxy({},{get:(_,key)=>key});
 for(const low of [true,false]){
  const used=new Set();let operations=0;
  const draw=(m,...v)=>{used.add(m);operations++;assert.ok(!v.includes(undefined))};
  const data=paintJanusDepth({low,obstacles:walls,M,box:draw,quad:draw,piece:draw,floorRect:draw});
  assert.equal(operations,data.elements);assert.ok(data.wallBays>=55);
  assert.ok(used.size<=15);assert.equal(data.frames,2);assert.equal(data.viaduct.piers,9);assert.ok(data.fixtures>15);
 }
});
test('JANUS photo sky is small and preserves the existing sky on network failure',async()=>{
 const file=new URL('../dist/'+JANUS_SKY.slice(2),import.meta.url), b=readFileSync(file);
 assert.equal(b.toString('ascii',8,12),'WEBP');assert.ok(b.length<28_000);
 const T={SRGBColorSpace:'s',EquirectangularReflectionMapping:'e'}, result={},scene={background:'fallback'};
 await installJanusSky(T,scene,{load:(p,ok,progress,fail)=>fail()},result);
 assert.equal(scene.background,'fallback');assert.equal(result.photoError,true);
 const tex={};
 await installJanusSky(T,scene,{load:(p,ok)=>ok(tex)},result);
 assert.deepEqual(tex,{colorSpace:'s',mapping:'e'});assert.equal(scene.background,tex);assert.ok(result.photoSky);
 assert.equal(result.skyVariant,'front-orage');
 const fallback={}, paths=[];
 await installJanusSky(T,scene,{load:(p,ok,progress,fail)=>{paths.push(p);if(p===JANUS_SKY)fail();else ok(fallback);}},result);
 assert.deepEqual(paths,[JANUS_SKY,JANUS_SKY_FALLBACK]);
 assert.equal(result.skyVariant,'panorama-secours');assert.equal(scene.background,fallback);
 assert.equal(b.readUInt16LE(26)&0x3fff,2048);assert.equal(b.readUInt16LE(28)&0x3fff,1024);

});
