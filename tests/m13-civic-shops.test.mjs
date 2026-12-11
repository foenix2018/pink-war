import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {CIVIC_BLOCK,CIVIC_POSES} from '../dist/m13-civic-block.js';
import {CIVIC_STORE_FRONTS,civicShopFrame,buildCivicShop} from '../dist/m13-civic-shops.js';

const shops=[
 {id:'alimentation',x:-61.5,w:9.1},
 {id:'laverie',x:-48.2,w:8.4},
 {id:'reparation',x:-33.2,w:10.4}
];
test('six true display openings and three open doors have no opaque façade occluding them',()=>{
 for(const item of shops){
  const f=civicShopFrame(item,CIVIC_BLOCK.y),floor=CIVIC_BLOCK.y;
  for(const x of [f.x,...f.bays.map(b=>b.x)])for(const y of [floor+.84,floor+1.63,floor+2.10]){
   const hits=f.shell.filter(b=>Math.abs(x-b.x)<b.w/2&&Math.abs(y-b.y)<b.h/2).sort((a,b)=>a.z-b.z);
   assert.equal(hits[0].name,'back');assert.ok(hits[0].z-f.front>4.8);
  }
  for(const b of f.bays){
   assert.ok(Math.abs(b.x-f.x)-b.w/2>=f.door/2-1e-8);
   assert.ok(Math.abs(b.x-f.x)+b.w/2<=f.inner+1e-8);
  }
  assert.ok(f.front-1.6>CIVIC_BLOCK.z1);
  assert.ok(f.shell.every(b=>b.z+b.d/2<CIVIC_BLOCK.z2));
 }
 assert.equal(new Set(Object.values(CIVIC_STORE_FRONTS).map(c=>JSON.stringify(c.profile))).size,3);
 assert.equal(CIVIC_POSES.length,8);
});

test('each shop uses its own canopy profile and visible interior props, with no glass covering the door',()=>{
 for(const item of shops){
  const relative=[],shapes=[],facade=[];
  const M=new Proxy({},{get:(_,id)=>id});
  const m=buildCivicShop(T,{...item,title:item.id,sub:'',color:'#ededed'},CIVIC_BLOCK.y,{
   M,p:(mat,x,y,z,w,h,d)=>relative.push({mat,x,y,z,w,h,d}),q(){},plaque:(id,...rest)=>facade.push([id,...rest]),shape:(mat,points)=>shapes.push({mat,points}),round:{},compact:true
  });
  assert.equal(m.windows,2);assert.equal(facade.length,1);
  assert.ok(shapes.every(s=>s.points.length===4&&s.points.flat().every(Number.isFinite)));
  const glass=relative.filter(b=>b.mat==='shopGlass');
  assert.equal(glass.length,item.id==='laverie'?8:4);
  assert.ok(glass.every(b=>Math.abs(b.x-item.x)-b.w/2>=.60));
  assert.equal(glass.filter(b=>Math.abs(b.z-(76.35+.156))<.004).length,2,"two parked glass leaves");
  assert.ok(relative.length<150);
  assert.ok(relative.some(b=>b.z>79&&b.y>CIVIC_BLOCK.y+.3));
 }
});
