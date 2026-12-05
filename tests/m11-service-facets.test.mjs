import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {BUILDINGS,ROUTE,buildCollisions} from '../dist/m11-layout.js';
import {vesperDistrictSigns} from '../dist/m11-wayfinding.js';
import {planM11ServiceFacets,attachM11ServiceFacets} from '../dist/m11-service-facets.js';
const plans=planM11ServiceFacets(BUILDINGS);

test('the HELIX fascia lives between the existing second window and attachment bands',()=>{
 const p=plans[0],[x,z,y,w,d,h]=p.site;
 assert.equal(p.id,'sortie');
 assert.ok(p.bottom>y+.3+3.12+.65+1);
 assert.ok(p.top<y+.32+2*3.12-.068);
 assert.ok(p.regions.every(([a,b])=>Math.max(-a,b)<d/2));
 const plaque=vesperDistrictSigns(BUILDINGS).find(p=>p.id==='helix');
 assert.ok(p.bottom>plaque.at[1]+(plaque.h+.08)/2+.05);
 assert.ok(ROUTE.filter(a=>Math.abs(a[2]-z)<d/2).every(a=>a[0]-2.9>p.anchor[0]+p.reach));
});
test('both wings of the dam fascia keep the sign, hatch and crest route clear',()=>{
 const p=plans[1],plaque=vesperDistrictSigns(BUILDINGS).find(p=>p.id==='vannes'),[x,z,y,w,d,h]=p.site;
 assert.equal(p.id,'barrage');assert.equal(p.regions.length,2);
 for(const [a,b] of p.regions)assert.ok(a> -w/2&&b<w/2&&(b<-(plaque.w+.1)/2||a>(plaque.w+.1)/2));
 assert.ok(p.top<y+h&&p.bottom>y+2.25&&p.anchor[1]+p.reach< -45);
 assert.ok(Math.max(...ROUTE.filter(a=>Math.abs(a[0]-x)<w).map(a=>a[1]))<p.bottom-2);
});
test('static, well oriented surfaces fit in the existing kit and add no collisions',()=>{
 const tris=[],start=JSON.stringify(buildCollisions()),out=attachM11ServiceFacets(T,{sector(){},add(g,m){tris.push([g,m]);}},BUILDINGS);
 assert.equal(out.facades,2);assert.ok(out.triangles<145);assert.ok(tris.length<=4);
 for(const [g,m] of tris){
  const n=g.attributes.normal.array,p=g.attributes.position.array;
  for(let i=0;i<n.length;i+=3){assert.ok(p[i]<0?n[i]>0:n[i+2]>0);assert.ok(Math.abs(Math.hypot(n[i],n[i+1],n[i+2])-1)<1e-4);}
 }
 assert.equal(JSON.stringify(buildCollisions()),start);
});
