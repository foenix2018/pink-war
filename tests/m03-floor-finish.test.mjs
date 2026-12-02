import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {AREAS,areaAt} from '../dist/m03-layout.js';
import {M03_GROUND_FINISH,M03_INLAYS,m03GroundSurface} from '../dist/m03-floor-finish.js';
import {M03_LOADING_RAMP as R,M03_LOADING_FLOORS,m03LoadingHeight} from '../dist/m03-loading-ramp.js';
import {sectorTraversal,decodeSector} from '../dist/m03-sector.js';
import {walkingSurface} from '../dist/surface-steps.js';

test('M03 ground finish covers all 12 authored areas without changing collision datum',()=>{
 assert.deepEqual(Object.keys(M03_GROUND_FINISH).sort(),AREAS.map(a=>a.id).sort());
 for(const p of M03_INLAYS){
  const r=AREAS.find(a=>a.id===p.area);
  assert.ok(p.x1<p.x2&&p.z1<p.z2);
  assert.ok(p.x1>=r.x1&&p.x2<=r.x2&&p.z1>=r.z1&&p.z2<=r.z2,p.area+':'+p.material);
  assert.equal(areaAt((p.x1+p.x2)/2,(p.z1+p.z2)/2),p.area);
  assert.ok(p.area==='annexe'?p.y>.04&&p.y<.05:p.y<.033);
 }
});

test('M03 floor sounds distinguish road, aggregates, slab and inspection surfaces',()=>{
 for(const [x,z,expected] of [[0,52,'tarmac'],[12.4,49,'concrete'],[-33,31,'concrete'],[37.52,25,'metal'],[-64,-59.2,'metal'],[72,50,'gravel'],[49,-21.5,'metal'],[-43,-72,'metal'],[83,-49,'tarmac'],[82,-91,'concrete'],[75,-94.5,'gravel']]){
  assert.equal(m03GroundSurface({x,z}),expected,x+','+z);
 }
});

test('M03 deck profile is continuous at the joint and feet precisely follow the tapered loading plate',()=>{
 const t=sectorTraversal({stairs:[],decks:[]}),x=80;
 let previous=null;
 for(let z=R.trainZ;z<R.footZ;z+=.04){
  const h=m03LoadingHeight(z),support=t.surfaces(x,z);
  assert.ok(Math.abs(t.height(x,z)-h)<1e-10);
  if(previous!==null)assert.ok(h<=previous+1e-10&&previous-h<.02);
  previous=h;
  assert.equal(walkingSurface({player:{x,z,elevation:h},surfacesAt:()=>support},{ground:m03GroundSurface}),'metal');
 }
 assert.equal(t.height(77.9,-93),0);assert.equal(t.height(82.01,-93),0);
 assert.equal(t.height(x,R.footZ+.02),0);assert.equal(t.height(x,R.trainZ-.005),0);
 assert.equal(M03_LOADING_FLOORS[0].height,M03_LOADING_FLOORS[1].from);
});

test('M03 room treatments render in front of their actual baked floor slabs',()=>{
 const asset=name=>readFileSync(new URL('../dist/assets/m03/vesper-sector.'+name,import.meta.url));
 const meta=JSON.parse(asset('json')),bin=asset('bin'),{world}=decodeSector(meta,bin.buffer.slice(bin.byteOffset,bin.byteOffset+bin.byteLength));
 for(const [id,x,z] of [['annexe',-29,29],['atelier',30,29]]){
  let base=-Infinity;
  for(let i=0;i<world.n;i++){
   const k=i*12,p=world.pos,y=p[k+1]*meta.scale;
   if(y<0||y>.08||[4,7,10].some(j=>p[k+j]!==p[k+1]))continue;
   const xs=[0,3,6,9].map(j=>p[k+j]*meta.scale),zs=[2,5,8,11].map(j=>p[k+j]*meta.scale);
   const xl=Math.min(...xs),xh=Math.max(...xs),zl=Math.min(...zs),zh=Math.max(...zs);
   if(xh-xl>10&&zh-zl>10&&x>xl&&x<xh&&z>zl&&z<zh)base=Math.max(base,y);
  }
  assert.ok(Number.isFinite(base),id);
  const patches=M03_INLAYS.filter(p=>p.area===id&&x>p.x1&&x<p.x2&&z>p.z1&&z<p.z2);
  assert.ok(patches.length&&Math.min(...patches.map(p=>p.y))>base,id);
 }
});
