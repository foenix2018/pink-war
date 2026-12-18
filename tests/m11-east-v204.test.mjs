import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {m11TailraceGrid,M11_TAILRACE_WAKE_PLAN,EAST_TOWER_AXIS} from '../dist/m11-east-v204.js';
import {planM11ControlTowers} from '../dist/m11-control-towers.js';
import {FLOORS} from '../dist/m11-layout.js';
function glb(name){
 const raw=gunzipSync(readFileSync(new URL('../dist/assets/m11/refit204/'+name+'.glb.gz',import.meta.url)));
 const j=JSON.parse(raw.toString('utf8',20,20+raw.readUInt32LE(12)));
 return {j,prim:j.meshes.flatMap(m=>m.primitives)};
}
test('tower geometry keeps its volume on the photographed side of the dam',()=>{
 for(const t of ['tour-est-v204','tour-est-v204-compact']){
  const {j,prim}=glb(t);
  const pts=prim.map(p=>j.accessors[p.attributes.POSITION]);
  const c=pts[0];
  assert.ok(Math.abs((c.min[0]+c.max[0])/2-EAST_TOWER_AXIS[0])<.001);
  assert.ok(Math.abs((c.min[2]+c.max[2])/2-EAST_TOWER_AXIS[1])<.001);
  const glass=prim.find(p=>j.materials[p.material].name==='verriere claire');
  assert.equal(j.materials[glass.material].alphaMode,'BLEND');
  const g=j.accessors[glass.attributes.POSITION],deck=FLOORS.find(f=>f.id==='barrage');
  assert.ok(g.min[2]>deck.z1&&g.min[2]>deck.z2&&g.min[1]>deck.height+10);
 }
});
test('fallback is straight and backed by the existing dam, even without GLB',()=>{
 const t=planM11ControlTowers()[1];
 for(const r of t.sections){
  const axes=[0,2].map(a=>{const values=r.map(v=>v[a]);return (Math.min(...values)+Math.max(...values))/2});
  assert.ok(axes.every((v,i)=>Math.abs(v-EAST_TOWER_AXIS[i])<.00001));
 }
 assert.ok(t.sections[0].some(([,y,z])=>y<8.5&&z<-35.7));
});
test('rock meshes remain below the passage and break the waterline in all eight groups',()=>{
 for(const t of ['roches-aval-v204','roches-aval-v204-compact']){
  const {j,prim}=glb(t);
  assert.equal(j.materials.length,3);
  assert.ok(prim.every(p=>j.accessors[p.attributes.POSITION].max[1]<-10));
  assert.ok(prim.some(p=>j.accessors[p.attributes.POSITION].min[1]<-20.21));
 }
 assert.equal(M11_TAILRACE_WAKE_PLAN.length,8);
});
test('retains the across-valley outline with fewer downstream subdivisions',()=>{
 let p=m11TailraceGrid(true),q=m11TailraceGrid(false);
 assert.equal(p.across,16);assert.equal(q.across,32);assert.ok(p.along>=4&&p.along<16);assert.ok(q.along>=p.along&&q.along<35);
});
