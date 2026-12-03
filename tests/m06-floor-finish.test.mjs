import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {AREAS,HEIGHTS,areaAt,createTraversal} from '../dist/m06-layout.js';
import {FLOOR_FOLEY,M06_INLAYS,finishM06Floors,m06GroundSurface} from '../dist/m06-floor-finish.js';
import {walkingSurface} from '../dist/surface-steps.js';

test('M06 treatment covers seven areas at real heights without a floor circle',()=>{
 assert.deepEqual(Object.keys(FLOOR_FOLEY).sort(),AREAS.map(a=>a.id).sort());
 for(const p of M06_INLAYS){
  const r=AREAS.find(r=>r.id===p.id);
  assert.ok(p.x1<p.x2&&p.z1<p.z2&&p.x1>=r.x1&&p.x2<=r.x2&&p.z1>=r.z1&&p.z2<=r.z2,p.id);
  assert.equal(areaAt((p.x1+p.x2)/2,(p.z1+p.z2)/2),p.id);
  assert.ok(p.y<.03||Math.abs(p.y-HEIGHTS.cabine)<.02||Math.abs(p.y-HEIGHTS.pont)<.02);
 }
 const M=new Proxy({},{get:(_,key)=>key});
 const tags=[];
 const s=finishM06Floors({M,floorRect(){},piece:(...a)=>tags.push(a),low:true});
 assert.equal(s.areas,7);assert.ok(s.slots>250);assert.equal(tags.length,12);
 assert.ok(tags.every(([m,x,,z])=>m==='servicePaint'&&Math.abs(x)>9&&z<-62));
});

test('M06 catwalk support has a single owner at the old overlapping landing',()=>{
 const t=createTraversal();
 for(const z of [-17.999,-16,-12.00001,-12,-11.999,-11,-1,1.9]){
  const support=t.surfaces(92,z);assert.equal(support.length,1,JSON.stringify([z,support]));assert.equal(support[0].surface,'metal');
  assert.ok(Math.abs(support[0].height-(z<=-12?6:6-6*(z+12)/14))<1e-8);
 }
});

test('M06 footsteps match ballast, cast slabs and actual machine supports',()=>{
 for(const [x,z,y,type] of [[4,88,0,'concrete'],[-58,79,0,'gravel'],[1,36,0,'concrete'],[-25.5,35,0,'metal'],[76.75,22,0,'metal'],[9.9,-80,0,'metal'],[-82,-73.85,0,'metal']]){
  assert.equal(m06GroundSurface({x,z,elevation:y}),type,x+','+z);
 }
 const t=createTraversal(),g={player:{x:-24,z:49,elevation:4.5},surfacesAt:(...a)=>t.surfaces(...a)};
 assert.equal(walkingSurface(g,{ground:m06GroundSurface}),'metal');
});

test('M06 adaptation feedback appears on the physical column, not as circles on the floor',()=>{
 const art=readFileSync(new URL('../dist/m06-art.js',import.meta.url),'utf8');
 const dressing=readFileSync(new URL('../dist/m06-dressing.js',import.meta.url),'utf8');
 const mission=readFileSync(new URL('../dist/m06-mission.js',import.meta.url),'utf8');
 assert.doesNotMatch(art+dressing,/RingGeometry/);
 assert.match(art,/adaptationSignal:'column'/);
 assert.match(mission,/CHANGE DE POSITION/);
});
