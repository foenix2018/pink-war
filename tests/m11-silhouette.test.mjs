import test from 'node:test';
import assert from 'node:assert/strict';
import {M11_SPILL_BAYS,M11_DAM_BOTTOM,M11_DAM_CROWN,m11ArchSection,m11ButtressProfile} from '../dist/m11-gorge-structure.js';
import {districtFacadeShell,vesperWindowProfile} from '../dist/m11-facades.js';
import {ROUTE,BUILDINGS,FLOORS,walkSurfaces,WALKWAY_CAPS} from '../dist/m11-layout.js';
import {exposedRampCaps,m11TreadLane} from '../dist/m11-walkway-seams.js';

test('five curved spans leave clearance below the original crest and have tapered toes',()=>{
 assert.equal(M11_SPILL_BAYS.length-1,5);
 for(let i=1;i<M11_SPILL_BAYS.length;i++){
  const a=M11_SPILL_BAYS[i-1],b=M11_SPILL_BAYS[i];
  for(const v of [0,.5,1]){
   const edge=m11ArchSection(a,b,0,v),mid=m11ArchSection(a,b,.5,v);
   assert.ok(edge[2]-mid[2]>1.4);
   assert.ok(mid[1]>=M11_DAM_BOTTOM&&mid[1]<=M11_DAM_CROWN+.0001);
   if(v<1)assert.ok(mid[1]<25-1.38);
  }
  assert.ok(m11ButtressProfile(0).half-m11ButtressProfile(1).half>1.5);
 }
});
test('district shells place curved glass behind actual holes, not on the street face',()=>{
 const b=BUILDINGS[2], x=b[0],z=b[1], w=b[3],d=b[4];
 const materials=[],noop=()=>{};
 const count=districtFacadeShell({box:noop,rod:noop,quad:(a,b,c,d,mat)=>materials.push({points:[a,b,c,d],mat})},b,'civic',true);
 assert.ok(count>4);
 const glass=materials.filter(v=>/glass/.test(v.mat));
 assert.ok(glass.length>count);
 for(const {points} of glass)
  assert.ok(points.every(p=>Math.abs(p[0]-x)<=w/2-.08&&Math.abs(p[2]-z)<=d/2-.08));
 assert.ok(vesperWindowProfile('civic',2).length>vesperWindowProfile('helix',2).length);
});
test('rendered wedges cover the open bend joints at an existing walkable height',()=>{
 const caps=exposedRampCaps(ROUTE,FLOORS).filter(c=>c.index<17||c.index>21);
 assert.deepEqual(caps,WALKWAY_CAPS);assert.ok(caps.length>=5);
 for(const {faces} of caps)for(const [a,b,c] of faces){
  assert.ok((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])>0);
  const x=(a[0]+b[0]+c[0])/3,z=(a[2]+b[2]+c[2])/3;
  assert.ok(walkSurfaces(x,z).some(f=>Math.abs(f.height-a[1])<.001));
 }
});
test('treads add bounded relief, a real riser and a joined last corner',()=>{
 const t=m11TreadLane([[-1,0,0],[1,0,0],[1,.56,1],[-1,.56,1]]);
 assert.ok(t.length>3);
 for(const {tread,riser} of t){
  assert.ok(tread.every(p=>p[1]===tread[0][1]));
  assert.ok(Math.abs(riser[2][1]-riser[0][1])<=.139);
 }
 assert.equal(t.at(-1).close[2][1],.56);
});
