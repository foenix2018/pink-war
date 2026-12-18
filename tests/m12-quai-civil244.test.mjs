import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {LOCKED_BUILDINGS,INTERACTIONS,createTraversal,floorAt} from '../dist/m12-layout.js';
import {isCivilQuay244,CIVIL_QUAY_FACES_244} from '../dist/m12-quai-civil-v244.js';
const asset=suffix=>{
 const gz=readFileSync(new URL('../dist/assets/m12/refit244/quai-civil-v244'+suffix+'.glb.gz',import.meta.url));
 const raw=gunzipSync(gz),n=raw.readUInt32LE(12),j=JSON.parse(raw.toString('utf8',20,20+n));
 const ps=j.meshes.flatMap(m=>m.primitives);
 return {j,ps,bytes:gz.length,tri:ps.reduce((a,p)=>a+j.accessors[p.indices].count/3,0),
 pos:p=>{const a=j.accessors[p.attributes.POSITION],v=j.bufferViews[a.bufferView],first=28+n+(v.byteOffset??0)+(a.byteOffset??0);
 return Array.from({length:a.count},(_,i)=>[0,4,8].map(x=>raw.readFloatLE(first+i*(v.byteStride??12)+x)));}};
};
test('The two replacements stay in the original locked footprints and the embarkation route remains clear',()=>{
 const sites=LOCKED_BUILDINGS.filter(isCivilQuay244);
 assert.deepEqual(sites,[[70,30,4,6,8,6],[102,25,4,7,6,6]]);
 assert.ok(INTERACTIONS.some(o=>o.id==='extraction'));
 assert.deepEqual(CIVIL_QUAY_FACES_244.map(o=>[o.title,o.sign]),[['LOGISTIQUE',1],['EMBARQUEMENT',-1]]);
 assert.ok(CIVIL_QUAY_FACES_244.every(o=>floorAt(o.x+o.v*o.sign,o.z)===4));
 const h=createTraversal().height;
 for(let z=21;z<=34;z+=.4)assert.equal(h(79,z,0,4.01),4);
});
test('Both assets are seated, have proper glazed openings, and maintain sheltered overhangs inside the old envelope',()=>{
 for(const a of [asset(''),asset('-compact')]){
  assert.equal(a.ps.length,6);
  let braces=0;
  for(const p of a.ps)for(const [x,y,z] of a.pos(p)){
   if(x<85){
    assert.ok(x>=67-.0001&&x<=73.0001&&z>=25.9999&&z<=34.0001&&y>=2.929&&y<10, JSON.stringify([x,y,z]));
    if(y<3.99){assert.ok(x<=68.51);braces++;}
   }else assert.ok(x>=98.4999&&x<=105.5001&&z>=21.9999&&z<=28.0001&&y>=3.99&&y<10, JSON.stringify([x,y,z]));
  }
  assert.ok(braces>4);
  const glass=a.ps.find(p=>a.j.materials[p.material].name==='Verre civil clair');
  assert.equal(a.j.accessors[glass.indices].count/3,8);
  assert.ok(a.pos(glass).every(([x,y,z])=>(x<73||x>98.5)&&y>4.8&&y<6.8));
 }
});
test('Compact profile preserves its six material batches while reducing transfer and indices',()=>{
 const full=asset(''),lite=asset('-compact');
 assert.deepEqual([full.tri,lite.tri],[1656,1304]);
 assert.ok(lite.bytes<.81*full.bytes);
 assert.deepEqual(lite.j.materials.map(m=>m.name),full.j.materials.map(m=>m.name));
});
