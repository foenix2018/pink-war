import test from 'node:test';
import assert from 'node:assert/strict';
import {m11ClimbSpans,buildM11ClimbFrame} from '../dist/m11-climb-frame.js';
import {treadSideClosure} from '../dist/m11-walkway-seams.js';
import {BRIDGE_RAILS} from '../dist/m11-layout.js?v=clearance-1';

test('side seam splits at the exact intersection instead of crossing itself',()=>{
 const faces=treadSideClosure([0,0,0],[1,.2,0],.1);
 assert.equal(faces.length,2);
 const c1=faces[0][1],c2=faces[1][0];
 assert.deepEqual(c1,[.5,.1,0]);assert.deepEqual(c1,c2);
 for(const face of faces){
  assert.ok(face.every(([x,y,z])=>x>=0&&x<=1&&y>=0&&y<=.2&&z===0));
  const d=face.map(p=>p[1]-.2*p[0]).filter(v=>Math.abs(v)>1e-8);
  assert.ok(d.every(v=>v>0)||d.every(v=>v<0));
 }
 assert.deepEqual(treadSideClosure([0,0,0],[1,0,0],0),[]);
});

test('the approach channels follow existing edges rather than narrowing the stairs',()=>{
 const spans=m11ClimbSpans();
 assert.ok(spans.length>=3);
 for(const {a,b,length} of spans){
  assert.ok(BRIDGE_RAILS.some(([x,y])=>x===a&&y===b));
  assert.ok(length>1.5&&length<18);
 }
 let quads=0,rods=0;
 const k={box(a){assert.ok(a.every(Number.isFinite));},quad(...p){assert.ok(p.slice(0,4).flat().every(Number.isFinite));quads++;},rod(a,b){assert.ok(a.concat(b).every(Number.isFinite));rods++;},sector(){}};
 const art=buildM11ClimbFrame(k,{low:true});
 assert.equal(art.spans,spans.length);assert.ok(art.gussets>10&&art.luminaires>=3);assert.equal(quads,spans.length*4);assert.ok(rods<125);
});
