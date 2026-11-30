import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m15-layout.js';
import {galleryPlan,galleryCollisions,galleryShelter,renderGallery} from '../dist/m15-gallery.js';
import {facadePlan,renderFacadeBay} from '../dist/m15-facades.js';
import {m15WorldCollisions,m15Shelter} from '../dist/m15-environment.js';
import {M15_SOUND_SOURCES} from '../dist/m15-soundscape.js';
test('Three galleries fit their deck, support posts and guardrails retain physical clearance along entire guide segments',()=>{
 const plans=galleryPlan(),cols=galleryCollisions();assert.equal(plans.length,3);assert.equal(cols.length,44);
 for(const p of plans){const b=L.BRIDGES.find(v=>v.id===p.id);assert.ok(p.a>b.x1&&p.c<b.x2);assert.ok(galleryShelter((p.a+p.c)/2,p.z));assert.equal(m15Shelter((p.a+p.c)/2,p.z),.68);assert.ok(M15_SOUND_SOURCES.some(s=>s.id==='vent-'+p.id&&s.x===(p.a+p.c)/2));}
 for(const c of cols){
  assert.equal(L.groundSample(c.x,c.z),c.y);assert.ok(m15WorldCollisions().some(v=>v.kind===c.kind&&v.x===c.x&&v.z===c.z));
  for(const path of L.GUIDES)for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.5));
   for(let j=0;j<=n;j++){const t=j/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,y=a.y+(b.y-a.y)*t;if(Math.abs(y-c.y)>2)continue;
    assert.ok(Math.hypot(Math.max(0,Math.abs(x-c.x)-c.hx),Math.max(0,Math.abs(z-c.z)-c.hz))>=2);}
  }
 }
});
test('Facade hardware is confined to authored wall spans, roof panels have a pitch, compact profile uses fewer pieces',()=>{
 const f=facadePlan();assert.equal(f.length,104);
 for(const p of f){const w=L.WALLS.find(w=>w.id===p.wall);assert.ok(Math.abs(p.u)+p.span/2<Math.max(w.w,w.d)/2);}
 function count(compact){let parts=0,roofs=0;const api={box(...a){assert.ok(a.slice(0,6).every(Number.isFinite));parts++;},beam(a,b,w){assert.ok([...a,...b,w].every(Number.isFinite));parts++;},rail(){},pipe(){},sign(){},light(){},roofPanel(...a){assert.ok(Math.abs(a[7])>.05);roofs++;parts++;},compact};
 for(const p of galleryPlan())renderGallery(p,api);for(const p of f)renderFacadeBay(p,api);assert.ok(roofs>0);return parts;}
 assert.ok(count(true)<count(false));
});
