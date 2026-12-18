import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {ROAD_DECKS,walkSurfaces,createTraversal} from '../dist/m12-layout.js';
import {isRelayDescent} from '../dist/m12-rampe-v240.js';
const asset=suffix=>{
 const gz=readFileSync(new URL('../dist/assets/m12/refit240/rampe-relais-v240'+suffix+'.glb.gz',import.meta.url));
 const raw=gunzipSync(gz),n=raw.readUInt32LE(12),j=JSON.parse(raw.toString('utf8',20,20+n));
 const ps=j.meshes.flatMap(m=>m.primitives);
 return {j,ps,bytes:gz.length,tri:ps.reduce((a,p)=>a+j.accessors[p.indices].count/3,0),
 pos:p=>{const a=j.accessors[p.attributes.POSITION],v=j.bufferViews[a.bufferView],first=28+n+(v.byteOffset??0)+(a.byteOffset??0);
 return Array.from({length:a.count},(_,i)=>[0,4,8].map(x=>raw.readFloatLE(first+i*(v.byteStride??12)+x)));}};
};
test('Exactly two descents are selected and their existing walk surface is continuous',()=>{
 assert.deepEqual(ROAD_DECKS.map((_,i)=>i).filter(isRelayDescent),[27,28]);
 const h=createTraversal().height;let previous=16;
 for(const {a,b} of [...ROAD_DECKS].filter((_,i)=>isRelayDescent(i)))for(let q=0;q<=80;q++){
  const [x,y,z]=a.map((v,j)=>v+(b[j]-v)*q/80);
  assert.ok(Math.abs(h(x,z,0,y+.03)-y)<.031);
  assert.ok(Math.abs(y-previous)<.026);previous=y;
 }
 assert.equal(previous,12);
});
test('Compact profile preserves mounts and reduces geometry and transfer size',()=>{
 const full=asset(''),small=asset('-compact');
 assert.deepEqual([full.tri,small.tri],[432,336]);
 assert.equal(small.ps.length,4);assert.ok(small.bytes<.75*full.bytes);
 for(const a of [full,small]){
  const names=a.j.materials.map(m=>m.name);
  assert.ok(names.some(n=>/opaline/.test(n)));
  for(const p of a.ps){
   const all=a.pos(p);let hugsDeck=0;
   for(const [x,y,z] of all){
    assert.ok(x>59&&x<80&&z>-39&&z<-23&&y>=12&&y<17.15);
    if(walkSurfaces(x,z).some(f=>/^route-(27|28)$/.test(f.id)&&y-f.height>0&&y-f.height<.06))hugsDeck++;
   }
   if(/anti derapant/.test(names[p.material]))assert.equal(hugsDeck,all.length);
  }
 }
});
