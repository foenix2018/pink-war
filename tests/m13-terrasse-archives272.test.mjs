import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ARCHIVE_TERRACE_272 as B,ARCHIVE_WALL_272 as W,ARCHIVE_TERRACE_PIECES_272 as parts,archiveTerraceUV272 as uv,archiveTerraceGeometry272} from '../dist/m13-terrasse-archives-v272.js';
import {ARCHIVES_BRIDGE_268 as bridge} from '../dist/m13-passerelle-archives-v268.js';
import {FLOORS,BRIDGES,ROOMS,createTraversal,Y} from '../dist/m13-layout.js';
import {partitionM13Floors} from '../dist/m13-floor-spec.js';
import {cutJanusRect} from '../dist/m08-junctions.js';

const area=r=>(r.x2-r.x1)*(r.z2-r.z1),sum=rs=>rs.reduce((s,r)=>s+area(r),0);
const overlap=(a,b)=>Math.max(0,Math.min(a.x2,b.x2)-Math.max(a.x1,b.x1))*Math.max(0,Math.min(a.z2,b.z2)-Math.max(a.z1,b.z1));
test('all four sides cover just the exterior ring, without gaps or overlaps',()=>{
 const r=ROOMS.find(r=>r.id==='archives'),f=FLOORS.find(r=>r.id==='archives');
 assert.deepEqual(B,{x1:f.x1,x2:f.x2,z1:f.z1,z2:f.z2});
 assert.deepEqual(W,{x1:r.x-r.w/2,x2:r.x+r.w/2,z1:r.z-r.d/2,z2:r.z+r.d/2});
 assert.equal(sum(parts),area(B)-area(W));assert.equal(sum(parts),660);
 let native=0;
 for(const f of partitionM13Floors(FLOORS,BRIDGES).cells.filter(c=>c.material==='archiveFloor'))
  native+=area(f)-sum(parts.reduce((rs,p)=>rs.flatMap(r=>cutJanusRect(r,p)),[f]));
 assert.equal(native,660);
 for(let i=0;i<parts.length;i++){
  assert.equal(overlap(parts[i],W),0);assert.equal(overlap(parts[i],bridge),0);
  for(let j=i+1;j<parts.length;j++)assert.equal(overlap(parts[i],parts[j]),0);
 }
});
test('existing head-on approach and all terrace strips retain their walkable height',()=>{
 const h=createTraversal().height;
 for(const p of parts)for(let x=p.x1+.1;x<p.x2;x+=.5)for(let z=p.z1+.1;z<p.z2;z+=.5)assert.equal(h(x,z,0,9),Y);
 for(let x=-21;x<-13;x+=.09)assert.equal(h(x,12,0,9),Y);
});
test('one continuous uniquely mapped mesh for the entire four-sided terrace',()=>{
 class G{a={};setAttribute(k,v){this.a[k]=v;}setIndex(i){this.i=i;}computeVertexNormals(){}computeBoundingSphere(){}}
 class A{constructor(a,n){this.array=a;this.n=n;}}
 const g=archiveTerraceGeometry272({BufferGeometry:G,Float32BufferAttribute:A},Y);
 assert.deepEqual(uv(-65,-5),[0,1]);assert.deepEqual(uv(-15,29),[1,0]);
 assert.equal(g.i.length/3,8);assert.equal(g.a.uv.array.length,32);
 assert.ok(g.a.position.array.filter((_,i)=>i%3===1).every(y=>y>8&&y<8.009));
 assert.ok(g.a.uv.array.every(v=>v>=0&&v<=1));
});
test('compact atlas does not require the standard asset and is below 37.5KB',()=>{
 const f=s=>readFileSync(new URL('../dist/assets/m13/refit272/terrasse'+s+'.webp',import.meta.url));
 const full=f(''),mini=f('-compact');
 assert.equal(full.toString('ascii',8,12),'WEBP');assert.equal(mini.toString('ascii',8,12),'WEBP');
 assert.ok(mini.length<37500&&mini.length<full.length*.5);
});
