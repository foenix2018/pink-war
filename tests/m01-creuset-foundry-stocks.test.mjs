import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {buildCreusetWorld} from '../dist/m01-creuset-director-world.js';
import {stockData} from '../dist/m01-creuset-foundry-stocks-data.js';
import {FOUNDRY_STOCK_SITES} from '../dist/m01-creuset-foundry-stocks.js';

test('foundry stocks are open grounded bins in a single batch, clear of solid cover',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 const mesh=w.rooms[3].getObjectByName('Fonderie · bacs de pièces réfractaires');
 const [p,n,u,c,idx]=stockData;
 assert.equal(mesh.count,23);
 assert.equal(FOUNDRY_STOCK_SITES.length,23);
 assert.equal(idx.length/3,78);
 assert.ok(mesh.isInstancedMesh);
 for(let i=0;i<c.length;i+=3){
  assert.ok(c.slice(i,i+3).every(x=>Number.isFinite(x)&&x>.5&&x<1.2));
  assert.ok(Math.max(...c.slice(i,i+3))-Math.min(...c.slice(i,i+3))<.035);
 }
 assert.ok(u.every(x=>Number.isFinite(x)&&x>=0&&x<=1));
 assert.equal(p.length,n.length);
 mesh.updateWorldMatrix(true,false);
 mesh.geometry.computeBoundingBox();
 const mat=new T.Matrix4(), local=new T.Matrix4(), ray=new T.Raycaster(), dir=new T.Vector3(0,-1,0);
 FOUNDRY_STOCK_SITES.forEach((s,i)=>{
  mesh.getMatrixAt(i,local);mat.multiplyMatrices(mesh.matrixWorld,local);
  const a=mesh.geometry.boundingBox.clone().applyMatrix4(mat), centre=a.getCenter(new T.Vector3());
  const floor=w.height(centre.x,centre.z);
  assert.ok(Math.abs(a.min.y-floor)<.02);
  const any=w.solids.some(b=>a.max.x>b.x-b.hx&&a.min.x<b.x+b.hx
    &&a.max.z>b.z-b.hz&&a.min.z<b.z+b.hz&&a.max.y>b.y&&a.min.y<b.y+b.height);
  assert.equal(any,false,`stock overlaps cover at ${s}`);
  ray.set(new T.Vector3(centre.x,a.max.y+.4,centre.z),dir);
  const hit=ray.intersectObject(mesh,false).find(x=>x.instanceId===i);
  assert.ok(hit&&a.max.y-hit.point.y>.07,'centre is recessed below rim');
 });
});
