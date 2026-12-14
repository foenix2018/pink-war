import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {planCentreParvis,buildM07MainPortal,PARVIS} from '../dist/m07-centre-parvis.js';
import {CENTRE_JOURNAL_MOUNT as J} from '../dist/m07-centre-journal.js';
import {buildCollisions,createTraversal,INTERACTIONS} from '../dist/m07-layout.js';
import {moveInArena} from '../dist/game-logic.js';
test('the parvis uses staggered, bounded slabs and drain cutouts with no overlays',()=>{
 const {tiles,drains}=planCentreParvis();
 const overlap=(a,b)=>Math.min(a.x2,b.x2)-Math.max(a.x1,b.x1)>1e-6&&Math.min(a.z2,b.z2)-Math.max(a.z1,b.z1)>1e-6;
 assert.ok(tiles.length>=25&&tiles.length<80);
 assert.equal(drains.length,3);
 for(const [i,t] of tiles.entries()){
  assert.ok(t.x1>=PARVIS.x1&&t.x2<=PARVIS.x2&&t.z1>=PARVIS.z1&&t.z2<=PARVIS.z2);
  assert.ok(!tiles.slice(i+1).some(q=>overlap(q,t)));
  assert.ok(!drains.some(q=>overlap(q,t)));
 }
});
test('new glazing, pulls and metal frame are recessed inside the old door aperture',()=>{
 const points=[],x=50,gr=3.8,z=-20,add=(g,m)=>{g.computeBoundingBox();points.push([g.boundingBox,m]);};
 const tr=g=>g.translate(0,gr,z);
 const box=(x,y,n,w,h,d,m)=>add(tr(new T.BoxGeometry(w,h,d).translate(x,y,n)),m);
 const materials={dark:new T.MeshStandardMaterial(),metal:new T.MeshStandardMaterial()};
 buildM07MainPortal(T,{opening:{x,w:3.42,h:3.34},box,add,tr,materials});
 assert.ok(points.length>=25);
 const glass=points.filter(([,m])=>m.name.includes('feuilleté'));
 assert.equal(glass.length,2);
 for(const [b] of points){
  assert.ok(b.max.x<J.x-J.width/2);
  assert.ok(b.min.x>=x-1.711&&b.max.x<=x+1.711);
  assert.ok(b.min.z>=-20.57&&b.max.z<=-19.960);
 }
});
test('the unchanged exterior journal stays reachable from the extraction court and east walkway',()=>{
 const obs=buildCollisions(),walk=createTraversal(),doc=INTERACTIONS.find(e=>e.id==='doc-journal');
 assert.deepEqual([doc.x,doc.z],[50,-18.5]);
 assert.ok(Math.hypot(J.x-doc.x,-18.80-doc.z)<doc.radius);
 const f=[[53.4,-5.3],[53.4,-12],[52.3,-17.35],[J.x,-18.80]];
 const g=[[67.02,-15.0],[62.32,-15.0],[55.2,-16.3],[J.x,-18.80]];
 for(const pts of [f,[...f].reverse(),g,[...g].reverse()]){
  const p={x:pts[0][0],z:pts[0][1],elevation:3.8,grounded:true};
  for(let i=1;i<pts.length;i++){
   const [ax,az]=pts[i-1],[bx,bz]=pts[i];
   for(let j=1;j<=48;j++){
    const x=ax+(bx-ax)*j/48,z=az+(bz-az)*j/48;
    p.elevation=walk.height(p.x,p.z);moveInArena(p,x-p.x,z-p.z,.55,obs);
    assert.ok(Math.hypot(p.x-x,p.z-z)<.1,`blocked at ${x},${z}`);
   }
  }
 }
});
