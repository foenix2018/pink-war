import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {ROUTE,BRIDGE_RAILS} from '../dist/m11-layout.js';
import {buildM11Roads} from '../dist/m11-structures.js';
import {isM11DamStairRail,DAM_STAIR_LIGHTS} from '../dist/m11-dam-stair-spec.js';
const pack=compact=>{
 const f=new URL('../dist/assets/m11/refit203/montee-barrage-v203'+(compact?'-compact':'')+'.glb.gz',import.meta.url),z=readFileSync(f),raw=gunzipSync(z);
 const j=JSON.parse(raw.toString('utf8',20,20+raw.readUInt32LE(12))),p=j.meshes.flatMap(m=>m.primitives).map(p=>({surface:j.materials[p.material].name,points:j.accessors[p.attributes.POSITION],tri:j.accessors[p.indices].count/3}));
 return {size:z.length,p,count:p.reduce((s,v)=>s+v.tri,0)};
};
test('Seules les deux volées du barrage et leur palier sont remplacés',()=>{
 function run(stairs){const calls=[[],[],[]],f=i=>(...args)=>calls[i].push(args);buildM11Roads({box:f(0),rod:f(1),quad:f(2),sector:()=>{}},{stairs});return calls.map(q=>q.length);}
 const all=run('all'),only=run('only'),rest=run('omit');
 assert.deepEqual(rest.map((n,i)=>n+only[i]),all);
 assert.ok(only[2]>500);assert.equal(only[0],0);
 assert.equal(BRIDGE_RAILS.filter(([a,b])=>isM11DamStairRail(a,b)).length,5);
});
test('Les deux GLB conservent le même profil et les mêmes matériaux',()=>{
 const s=pack(false),p=pack(true);assert.ok(p.count<s.count*.65&&p.count<3100&&p.size<55_035);
 assert.equal(p.p.length,6);assert.deepEqual(p.p.map(v=>v.surface),s.p.map(v=>v.surface));
 for(const k of p.p){const {min,max}=k.points;assert.ok(min[0]>-40&&max[0]<-19.8,min);assert.ok(min[1]>11.47&&max[1]<26.09,max);assert.ok(min[2]>-30&&max[2]<-13.6,[min,max]);}
 const d=p.p.find(v=>v.surface.startsWith('marches')).points;
 assert.ok(Math.abs(d.min[1]-12)<.13&&Math.abs(d.max[1]-25)<.12);
});
test('Les lampes longent les cinq segments de garde-corps conservés',()=>{
 const rails=BRIDGE_RAILS.filter(([a,b])=>isM11DamStairRail(a,b));
 assert.equal(ROUTE[7][1],12);assert.equal(ROUTE[10][1],25);
 for(const {position:[x,y,z]} of DAM_STAIR_LIGHTS)assert.ok(rails.some(([a,b])=>{
  const dx=b[0]-a[0],dz=b[2]-a[2],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz)));
  return Math.hypot(x-a[0]-dx*t,z-a[2]-dz*t)<.5&&Math.abs(y-(a[1]+(b[1]-a[1])*t+.42))<.39;
 }),[x,y,z]);
});
