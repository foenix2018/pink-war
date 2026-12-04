import test from 'node:test';
import assert from 'node:assert/strict';
import {GALLERY_NODES,HYDRAULIC_HOUSES,galleryFrame,attachM11ReferenceArchitecture,m11DownstreamRibbons,m11StormSkyV} from '../dist/m11-reference-environment.js';
import {walkSurfaces,CREST_RAILS} from '../dist/m11-layout.js';
import {M11_DAM_BOTTOM} from '../dist/m11-gorge-structure.js';

test('the six lower service spans are joined, use three axes, and stay below the player traverse',()=>{
 assert.equal(GALLERY_NODES.length-1,6);
 for(let i=1;i<GALLERY_NODES.length;i++){
  const a=GALLERY_NODES[i-1],b=GALLERY_NODES[i];
  assert.deepEqual(galleryFrame(a,b,0),a);assert.deepEqual(galleryFrame(a,b,1),b);
  assert.ok(Math.hypot(b[0]-a[0],b[2]-a[2])<31);
  for(let n=0;n<=12;n++)for(const s of [-2.26,0,2.26]){
   const [x,y,z]=galleryFrame(a,b,n/12,s,1.14);
   assert.ok(y>M11_DAM_BOTTOM+20);
   assert.ok(walkSurfaces(x,z).every(d=>d.height-y>1.8),JSON.stringify({i,x,y,z}));
  }
 }
 assert.equal(CREST_RAILS.length,8);
});
test('three hydraulic cabins mark the horizon outside the walkable route',()=>{
 assert.deepEqual(HYDRAULIC_HOUSES.map(x=>x.x),[14,46,78]);
 for(const p of HYDRAULIC_HOUSES){
  assert.ok(p.y+p.h>=40);
  for(const a of [-1,0,1]) for(const b of [-1,0,1]){
   assert.deepEqual(walkSurfaces(p.x+a*p.w*.61,p.z+b*p.d*.65),[]);
  }
 }
});
test('architectural shell and detail stay finite, with a reduced mobile budget',()=>{
 const make=low=>{
  const count={quad:0,rod:0,box:0};
  const k={sector(){}};
  for(const key of Object.keys(count))k[key]=(...a)=>{
   a.flat().filter(x=>typeof x==='number').forEach(x=>assert.ok(Number.isFinite(x)));
   count[key]++;
  };
  return [attachM11ReferenceArchitecture(k,{low}),count];
 };
 const [base,a]=make(true),[d,b]=make(false);
 assert.deepEqual(base,d);assert.equal(base.anchoredPiers,7);assert.equal(base.hydraulicHouses,3);
 assert.ok(a.rod<b.rod&&b.quad<250);
});
test('the animated foam follows the downstream basin, not the playable crest',()=>{
 const full=m11DownstreamRibbons([14,46,78]),low=m11DownstreamRibbons([14,46,78],{low:true});
 assert.equal(full.length,39);assert.equal(low.length,21);
 for(const p of full){assert.ok(p.z>-31&&p.z+p.run<14);assert.ok(p.width<1.6);}
});

test('the storm projection keeps the horizon fixed and draws clouds lower in frame',()=>{
 assert.equal(m11StormSkyV(0),0);assert.equal(m11StormSkyV(.5),.5);assert.equal(m11StormSkyV(1),1);
 for(let i=51;i<100;i++){assert.ok(m11StormSkyV(i/100)>i/100);assert.ok(m11StormSkyV(i/100)<m11StormSkyV((i+1)/100));}
});
