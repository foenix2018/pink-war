import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m10-layout.js';
import {HELIX_SERVICE_BAYS as B,isHelixGalleryFixture,attachHelixGallery} from '../dist/m10-refonte-esplanade-v191.js';
const cmps=(a,b,pad=0)=>Math.abs(a.x-b.x)<a.hx+b.hx+pad&&Math.abs(a.z-b.z)<a.hz+b.hz+pad;
test('31 authored fixtures, six physical new bays no obstruction to the original route',()=>{
 const obs=L.buildCollisions({open:L.DOORS.map(d=>d.id)});
 assert.equal(obs.filter(isHelixGalleryFixture).length,31);
 for(const c of B){
  assert.equal(L.createTraversal().height(c.x,c.z),c.y);assert.equal(c.y,0);
  assert.ok(!obs.some(o=>o.kind!==c.kind&&c.y<o.y+o.height&&o.y<c.y+c.height&&cmps(c,o)));
  for(let i=1;i<L.WALKTHROUGH.length;i++){
   const a=L.WALKTHROUGH[i-1],b=L.WALKTHROUGH[i];
   for(let j=0;j<=32;j++){
    const p={x:a.x+(b.x-a.x)*j/32,z:a.z+(b.z-a.z)*j/32,hx:.50,hz:.50};
    assert.ok(!cmps(c,p));
   }
  }
  for(const p of [...L.SUPPLIES,...L.INTERACTIONS]){
   if(p.y!==0)continue;
   assert.ok(!cmps(c,{...p,hx:.72,hz:.72}));
  }
 }
});
const mount=(low,fetchImpl=async u=>new Response(await readFile(u)))=>{
 const root=new T.Group();const a=attachHelixGallery(T,root,{low,fetchImpl});return {root,a};
};
for(const low of [false,true])test('Blender: visible feet and caps, arcade clearance, real cubbies '+low,async()=>{
 const {root,a}=mount(low);
 try{
  await a.ready;assert.equal(a.replacing,true);const s=a.stats().kit;assert.ok(s.batches<=7&&s.triangles<14500);
  root.updateMatrixWorld(true);
  const ray=(p,dir,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...dir),0,far).intersectObject(root,true)[0];
  const pier=ray([-31,5.9,22],[0,-1,0],.6);assert.ok(pier&&pier.point.y>=5.48);
  for(const c of B){
   const cap=ray([c.x,c.height+.33,c.z],[0,-1,0],.5);
   assert.ok(cap&&Math.abs(cap.point.y-c.height)<.016);
   const v=c.x<0?1:-1;
   const near=ray([c.x+v,1.08,c.z+.3],[-v,0,0],.9);
   assert.ok(near&&Math.abs(near.point.x-c.x)<=c.hx);
  }
  for(const [x,z] of [[-36,28],[-34.8,46],[-32,34]]){
   const underside=ray([x,3,z],[0,1,0],2.65);
   assert.ok(!underside||underside.point.y>=4.88);
  }
 }finally{a.dispose();assert.equal(root.children.length,0);}
});
test('compact geometry is lighter without extra material groups; 404 leaves legacy safe',async()=>{
 const x=mount(false),y=mount(true),f=mount(true,async()=>new Response(null,{status:404}));
 try{
  await Promise.all([x.a.ready,y.a.ready,f.a.ready]);assert.equal(f.a.replacing,false);
  const a=x.a.stats().kit,b=y.a.stats().kit;assert.equal(a.batches,b.batches);assert.ok(b.triangles<a.triangles*.83);
  console.log('HELIX191',a,b);
 }finally{x.a.dispose();y.a.dispose();f.a.dispose();}
});
