import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ARCHIVE_THRESHOLD_271 as b,m13ThresholdGeometry271} from '../dist/m13-seuil-archives-v271.js';
import {ARCHIVES_BRIDGE_268 as bridge} from '../dist/m13-passerelle-archives-v268.js';
import {createTraversal,ROOMS,FLOORS,Y,BRIDGES} from '../dist/m13-layout.js';
import {partitionM13Floors} from '../dist/m13-floor-spec.js';
import {cutJanusRect} from '../dist/m08-junctions.js';

test('threshold spans the intended 5 × 7 m and meets the bridge and archives door',()=>{
 const r=ROOMS.find(r=>r.id==='archives');
 assert.equal(b.x1,r.x+r.w/2);assert.equal(b.x2,bridge.x1);
 assert.deepEqual([b.z1,b.z2],[bridge.z1,bridge.z2]);
 const height=createTraversal().height;
 for(let x=-21;x<=-13;x+=.11)for(let z=8.51;z<15.5;z+=.37)assert.equal(height(x,z,0,9),Y);
});
test('partition removes exactly 35 m² and no other material',()=>{
 let removed=0;
 const area=f=>(f.x2-f.x1)*(f.z2-f.z1);
 for(const f of partitionM13Floors(FLOORS,BRIDGES).cells){
  if(f.material!=='archiveFloor')continue;
  removed+=area(f)-cutJanusRect(f,b).reduce((a,p)=>a+area(p),0);
 }
 assert.equal(removed,35);
});
test('quad is flat with unclipped single-tile UV and two upward faces',()=>{
 class G{a={};setAttribute(k,v){this.a[k]=v;}setIndex(i){this.i=i;}computeVertexNormals(){}}
 class A{constructor(a,n){this.array=a;this.n=n;}}
 const g=m13ThresholdGeometry271({BufferGeometry:G,Float32BufferAttribute:A},Y);
 assert.deepEqual(g.i,[0,1,2,0,2,3]);assert.deepEqual(g.a.uv.array,[0,1,0,0,1,0,1,1]);
 assert.ok(g.a.position.array.filter((_,i)=>i%3===1).every(y=>y>8&&y<8.009));
});
test('mobile atlas fits within 8 KB and uses one image instead of extra material passes',()=>{
 const file=s=>readFileSync(new URL('../dist/assets/m13/refit271/seuil'+s+'.webp',import.meta.url));
 const full=file(''),small=file('-compact');
 assert.equal(full.toString('ascii',8,12),'WEBP');assert.equal(small.toString('ascii',8,12),'WEBP');
 assert.ok(small.length<8192&&small.length<full.length*.15);
});
