import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {ROAD_DECKS,ROAD_RAILS,createTraversal,walkSurfaces} from '../dist/m12-layout.js';
import {isEvacSpan242} from '../dist/m12-passerelle-v242.js';
const asset=suffix=>{
 const gz=readFileSync(new URL('../dist/assets/m12/refit242/passerelle-evac-v242'+suffix+'.glb.gz',import.meta.url));
 const raw=gunzipSync(gz),n=raw.readUInt32LE(12),j=JSON.parse(raw.toString('utf8',20,20+n));
 const ps=j.meshes.flatMap(m=>m.primitives);
 return {j,ps,bytes:gz.length,tri:ps.reduce((a,p)=>a+j.accessors[p.indices].count/3,0),
 pos:p=>{const a=j.accessors[p.attributes.POSITION],v=j.bufferViews[a.bufferView],first=28+n+(v.byteOffset??0)+(a.byteOffset??0);
 return Array.from({length:a.count},(_,i)=>[0,4,8].map(x=>raw.readFloatLE(first+i*(v.byteStride??12)+x)));}};
};
test('The three slope sections preserve the walk surface and the six existing rails',()=>{
 const ids=ROAD_DECKS.map((_,i)=>i).filter(isEvacSpan242);
 assert.deepEqual(ids,[31,32,33]);const h=createTraversal().height;
 for(const {a,b,edges} of ids.map(i=>ROAD_DECKS[i])){
  for(let q=0;q<=80;q++){
   const [x,y,z]=a.map((v,j)=>v+(b[j]-v)*q/80);
   assert.ok(Math.abs(h(x,z,0,y+.04)-y)<.036,JSON.stringify([x,y,z]));
  }
  for(const [a,b] of edges)assert.ok(ROAD_RAILS.some(([p,q])=>p.every((v,i)=>Math.abs(a[i]-v)<1e-6)&&q.every((v,i)=>Math.abs(v-b[i])<1e-6)));
 }
});
test('Upper walkway details stay within 6 cm of the deck; cable runs hang below it',()=>{
 for(const a of [asset(''),asset('-compact')]){
  assert.equal(a.ps.length,4);
  for(const p of a.ps){
   const parts=a.j.materials[p.material].name;
   for(const [x,y,z] of a.pos(p)){
    const above=walkSurfaces(x,z).filter(s=>/^route-(31|32|33)$/.test(s.id));
    assert.ok(above.length,JSON.stringify([x,y,z,parts]));
    assert.ok(above.some(v=>y-v.height<.065&&y-v.height>-.42),JSON.stringify([x,y,z,parts]));
    if(/livraison/.test(parts))assert.ok(above.some(v=>y-v.height<-.18&&y-v.height>-.37));
   }
  }
 }
});
test('Compact profile preserves the four batches while reducing transfer and indices',()=>{
 const full=asset(''),lite=asset('-compact');
 assert.deepEqual([full.tri,lite.tri],[1280,960]);
 assert.ok(lite.bytes<.75*full.bytes);
 assert.deepEqual(lite.j.materials.map(m=>m.name),full.j.materials.map(m=>m.name));
});
