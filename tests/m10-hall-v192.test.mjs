import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m10-layout.js';
import {HELIX_HALL_FIXTURES as H,isHelixHallFixture,attachHelixHall} from '../dist/m10-refonte-hall-v192.js';
function overlap(a,b,pad=0){return Math.abs(a.x-b.x)<a.hx+b.hx+pad&&Math.abs(a.z-b.z)<a.hz+b.hz+pad;}
test('the ten furnished locations avoid walls, reception, the security switch and circulation',{
},()=>{
 const obs=L.buildCollisions({open:L.DOORS.map(d=>d.id)});
 assert.equal(obs.filter(isHelixHallFixture).length,10);
 for(const c of H){
  assert.equal(L.createTraversal().height(c.x,c.z),6);
  assert.ok(c.x-c.hx>-19.61&&c.x+c.hx<19.61&&c.z-c.hz>-33.6&&c.z+c.hz<-16.2);
  assert.ok(!obs.some(o=>!(o.kind===c.kind&&o.x===c.x&&o.z===c.z)&&o.kind!=='podium'&&o.y<6+c.height&&o.y+o.height>6.01&&overlap(c,o)));
  for(const z of [-19,-20.4,-22.6,-25,-28.2,-29.4])for(const x of [0,6.6,7.3]){
   assert.ok(!overlap(c,{x,z,hx:.64,hz:.66}));
  }
 }
});
const mount=(low,fetchImpl=async u=>new Response(await readFile(u)))=>{
 const root=new T.Group();const a=attachHelixHall(T,root,{low,fetchImpl});return {root,a};
};
for(const low of [false,true])test('jointed floor, furniture feet and ceiling clearance '+low,async()=>{
 const {root,a}=mount(low);
 try{
  await a.ready;assert.equal(a.replacing,true);root.updateMatrixWorld(true);
  const stats=a.stats().kit;assert.ok(stats.batches<=9&&stats.triangles<13000);
  const ray=(p,dir,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...dir),0,far).intersectObject(root,true)[0];
  for(const [x,z] of [[0,-24.25],[7,-25],[0,-17],[8,-30.01],[-12,-17.5]]){
   const f=ray([x,6.2,z],[0,-1,0],.25);
   assert.ok(f&&f.point.y>=5.999&&f.point.y<=6.027);
   assert.equal(ray([x,6.2,z],[0,1,0],3.2),undefined);
  }
  assert.ok(ray([14.1,11,-22.28],[0,1,0],3.5)?.point.y>=12.76);
  assert.ok(ray([15.1,7.6,-21.45],[0,-1,0],1.3)?.point.y>6.55);
  assert.ok(ray([15.1,7,-23.73],[0,-1,0],.6)?.point.y>6.50);
 }finally{a.dispose();assert.equal(root.children.length,0);}
});
test('compact lamp and furniture mesh shares material groups and fails safely',async()=>{
 const x=mount(false),y=mount(true),f=mount(true,async()=>new Response(null,{status:404}));
 try{
  await Promise.all([x.a.ready,y.a.ready,f.a.ready]);assert.equal(f.a.replacing,false);
  const a=x.a.stats().kit,b=y.a.stats().kit;
  assert.equal(a.batches,b.batches);assert.ok(b.triangles<a.triangles*.90);
  console.log('HELIX192',a,b);
 }finally{x.a.dispose();y.a.dispose();f.a.dispose();}
});
