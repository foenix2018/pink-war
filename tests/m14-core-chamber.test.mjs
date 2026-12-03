import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {CHAMBER,isThroat,chamberPiers,renderCoreChamber} from '../dist/m14-core-chamber.js';
import {GUIDES,buildCollisions,FLOORS} from '../dist/m14-layout.js';

test('chamber piers are on the PINK deck away from both throats and on-foot guide points',()=>{
 const f=FLOORS.find(f=>f.id==='pink'),piers=chamberPiers(),collision=buildCollisions();
 assert.equal(piers.length,12);assert.ok(isThroat(Math.PI)&&isThroat(Math.PI/2));
 for(const p of piers){
  assert.ok(p.x-p.hx>f.x1&&p.x+p.hx<f.x2&&p.z-p.hz>f.z1&&p.z+p.hz<f.z2);
  assert.ok(collision.some(q=>q.id===p.id));
  for(const q of GUIDES.flat().filter(g=>Math.abs(g.y-68)<.2))assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>1.25,p.id);
 }
});
test('the mobile chamber is grouped into few materials and has both portals clear at head height',()=>{
 const root=new T.Group(),mats=Object.fromEntries(['steel','dark','pink','warm'].map(n=>[n,new T.MeshStandardMaterial()]));
 const box=(x,y,z,w,h,d,m)=>root.add(new T.Mesh(new T.BoxGeometry(w,h,d).translate(x,y,z),mats[m]));
 const stats=renderCoreChamber(T,{root,mats,box,beam(){},compact:true});
 assert.equal(stats.tiers,3);assert.equal(stats.yokes,4);assert.ok(stats.batches<=5&&stats.triangles<2500);
 root.updateMatrixWorld(true);
 const ray=(p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far).intersectObjects(root.children);
 assert.equal(ray([55,69.65,-125],[1,0,0],49).length,0);
 assert.equal(ray([105,69.65,-105],[0,0,-1],16).length,0);
 assert.ok(ray([CHAMBER.x+8,69.65,CHAMBER.z],[0,1,0],31).length>0);
});
