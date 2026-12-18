import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createTraversal,midChapterSpaces,buildCollisions,INTERACTIONS} from '../dist/m11-layout.js';
function pack(s){
 const f=new URL('../dist/assets/m11/refit200/poste-surveillance-v200'+(s?'-compact':'')+'.glb.gz',import.meta.url),gzip=readFileSync(f),data=gunzipSync(gzip),n=data.readUInt32LE(12);
 assert.equal(data.toString('ascii',0,4),'glTF');assert.equal(data.length,data.readUInt32LE(8));
 const j=JSON.parse(data.toString('utf8',20,20+n));
 const p=j.meshes.flatMap(m=>m.primitives).map(p=>({surface:j.materials[p.material].name,points:j.accessors[p.attributes.POSITION],tri:j.accessors[p.indices].count/3}));
 return {p,tri:p.reduce((s,t)=>s+t.tri,0),length:gzip.length};
}
test('Blender compact et standard partagent les mêmes volumes et cassettes',()=>{
 const full=pack(false),quick=pack(true);
 assert.ok(full.tri>quick.tri+125);assert.ok(full.length>quick.length&&quick.length<49000);
 assert.deepEqual(full.p.map(p=>p.surface),quick.p.map(p=>p.surface));
 for(const {points:{min,max}} of quick.p){
  assert.ok(min[0]>=-51.72&&max[0]<=-43.10&&min[1]>11.99&&max[1]<15.46&&min[2]>=-5.58&&max[2]<=.88,[min,max].join(';'));
 }
});
test('Le seuil est au niveau de la cour et dégagé entre les jambages',()=>{
 const s=midChapterSpaces().shelters.find(s=>s.room==='controle'),trav=createTraversal();
 const boxes=buildCollisions().filter(o=>['chapter-partition','chapter-door','objective-station'].includes(o.kind));
 for(const x of [-53.4,-52,-51.7,-50.6,-50.4,-49.4,-48.3]){
  assert.equal(trav.height(x,s.z,0,12),12);
  for(const z of [s.z-.70,s.z,s.z+.70])assert.ok(!boxes.some(b=>b.y<13.93&&b.y+b.height>12&&Math.abs(x-b.x)<b.hx+.205&&Math.abs(z-b.z)<b.hz+.205));
 }
 const it=INTERACTIONS.find(s=>s.id==='surveillance');assert.deepEqual(it.zoneAnchor,{x:-53,z:-10,y:12});assert.ok(it.x>-50&&it.z>-4.5&&it.z<-3);
});
