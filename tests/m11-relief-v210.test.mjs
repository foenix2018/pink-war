import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {walkSurfaces,ROUTE} from '../dist/m11-layout.js';
function glb(suffix='',stem='relief-barrage-v210'){
 const f=new URL('../dist/assets/m11/refit210/'+stem+suffix+'.glb.gz',import.meta.url),gz=readFileSync(f),raw=gunzipSync(gz),n=raw.readUInt32LE(12);
 const g=JSON.parse(raw.toString('utf8',20,20+n)),end=28+n;
 function arr(index){
  const a=g.accessors[index],v=g.bufferViews[a.bufferView],width=a.type==='VEC3'?3:1;
  const off=end+v.byteOffset+(a.byteOffset||0),size=({5126:4,5125:4,5123:2})[a.componentType];
  const fn=({5126:'readFloatLE',5125:'readUInt32LE',5123:'readUInt16LE'})[a.componentType];
  return Array.from({length:a.count},(_,i)=>width===1?raw[fn](off+i*size):Array.from({length:width},(_,j)=>raw[fn](off+(i*width+j)*size)));
 }
 const p=g.meshes.flatMap(m=>m.primitives).map(p=>({surface:g.materials[p.material].name,points:arr(p.attributes.POSITION),color:p.attributes.COLOR_0,idx:arr(p.indices)}));
 return {p,size:gz.length,tri:p.reduce((s,v)=>s+v.idx.length/3,0)};
}
test('Deux profils Blender, trois matériaux et couleurs de roche intégrées',()=>{
 const s=glb(),c=glb('-compact');
 assert.equal(c.p.length,3); assert.ok(c.p.every(p=>Number.isInteger(p.color)));
 assert.deepEqual(c.p.map(p=>p.surface),s.p.map(p=>p.surface));
 assert.ok(c.tri<s.tri*.46 && c.size<70_000);
});
test('Les faces restent sous les passages et le relief de fond hors de la gorge jouable',()=>{
 const c=glb('-compact');let overlaps=0;
 for(const {surface,points,idx} of c.p){
  if(surface.includes('lointain')){
   assert.ok(points.every(([x,y,z])=>Math.hypot(x-12,z)>197));
   continue;
  }
  for(let i=0;i<idx.length;i+=3){
   const ps=idx.slice(i,i+3).map(a=>points[a]);
   for(const w of [[1,0,0],[0,1,0],[0,0,1],[.5,.5,0],[.5,0,.5],[0,.5,.5],[1/3,1/3,1/3]]){
    const [x,y,z]=[0,1,2].map(j=>w.reduce((s,v,k)=>s+v*ps[k][j],0));
    const near=ROUTE.some(([a,,b])=>Math.hypot(x-a,z-b)<25);
    for(const f of walkSurfaces(x,z)){
     overlaps++;
     if(near)assert.ok(y<f.height-.35,JSON.stringify({surface,x,y,z,f}));
    }
   }
  }
 }
 assert.ok(overlaps>0);
});
test('Les huit groupes de rochers restent au contact de l’eau, sans mouvement des remous',async()=>{
 const {M11_TAILRACE_WAKE_PLAN}=await import('../dist/m11-east-v204.js');
 const c=glb('-compact','roches-aval-v210');
 assert.equal(M11_TAILRACE_WAKE_PLAN.length,8);assert.ok(c.tri<1650);
 const points=c.p.flatMap(p=>p.points);
 for(const [x,z] of M11_TAILRACE_WAKE_PLAN){
  assert.ok(points.some(([a,y,b])=>Math.hypot(a-x,b-z)<8&&y<=-20));
  assert.ok(points.some(([a,y,b])=>Math.hypot(a-x,b-z)<8&&y>-18));
 }
 assert.ok(points.every(([x,y,z])=>walkSurfaces(x,z).every(f=>y<f.height-1)));
});
