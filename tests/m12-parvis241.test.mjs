import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {TOWERS,FLOORS,ROUTE,INTERACTIONS,floorAt} from '../dist/m12-layout.js';
import {isRelayTower241} from '../dist/m12-parvis-v241.js';
const asset=suffix=>{
 const gz=readFileSync(new URL('../dist/assets/m12/refit241/parvis-relais-v241'+suffix+'.glb.gz',import.meta.url));
 const raw=gunzipSync(gz),n=raw.readUInt32LE(12),j=JSON.parse(raw.toString('utf8',20,20+n));
 const ps=j.meshes.flatMap(m=>m.primitives);
 return {j,ps,bytes:gz.length,tri:ps.reduce((a,p)=>a+j.accessors[p.indices].count/3,0),
 pos:p=>{const a=j.accessors[p.attributes.POSITION],v=j.bufferViews[a.bufferView],first=28+n+(v.byteOffset??0)+(a.byteOffset??0);
 return Array.from({length:a.count},(_,i)=>[0,4,8].map(x=>raw.readFloatLE(first+i*(v.byteStride??12)+x)));}};
};
test('The single tower is identified without changing the route, station, or terrain',()=>{
 const tower=TOWERS.filter(isRelayTower241);
 assert.deepEqual(tower,[[96,-21,12,8]]);
 assert.ok(INTERACTIONS.some(o=>o.id==='relais'&&o.x===89));
 assert.ok(ROUTE.some(p=>p.join(',')==='89,12,-27'));
 assert.equal(FLOORS.find(f=>f.id==='relais').height,12);
});
test('Both assets are seated, preserve the tower body envelope and leave relay traversal clear',()=>{
 
 for(const a of [asset(''),asset('-compact')]){
  assert.equal(a.ps.length,5);
  for(const p of a.ps)for(const [x,y,z] of a.pos(p)){
   assert.ok(x>=94.23&&x<=97.77&&z>=-26.7&&z<=-19.31&&y>=11.999&&y<22.02);
   if(y<=12.065)assert.equal(floorAt(x,z),12);
   if(y>12.075&&y<19.639)assert.ok(Math.abs(x-96)<=1.30001&&Math.abs(z+21)<=1.305, JSON.stringify([x,y,z]));
   assert.ok(Math.hypot(x-89,z+27)>5);
  }
  const glass=a.ps.find(p=>a.j.materials[p.material].name==='verre cabine');
  assert.equal(a.j.accessors[glass.indices].count/3,16);
  assert.ok(a.pos(glass).every(v=>v[1]>20.3&&v[1]<21.6));
 }
});
test('Compact profile preserves the material groups while shrinking transfer and geometry',()=>{
 const full=asset(''),lite=asset('-compact');
 assert.deepEqual([full.tri,lite.tri],[1516,1252]);
 assert.ok(lite.bytes<.86*full.bytes);
 assert.deepEqual(lite.j.materials.map(m=>m.name),full.j.materials.map(m=>m.name));
});
