import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ROOMS,buildCollisions} from '../dist/m16-layout.js';
import {memoryCeiling} from '../dist/m16-fixed-plaques.js';
import {m16VaultPoint,archiveVaultFixtures,attachArchiveRockVault} from '../dist/m16-archive-rock-vault.js';
const r=ROOMS.find(r=>r.id==='archives');
test('the rock vault sits inside the original shell with substantial corridor headroom',()=>{
 for(let i=0;i<30;i++)for(let j=0;j<30;j++){
 const [x,y,z]=m16VaultPoint(r,i*2/29-1,j*2/29-1);
 assert.ok(Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2&&y>r.height+4.0&&y<r.height+r.h);
 }
 const fixtures=memoryCeiling(r),next=archiveVaultFixtures(r,fixtures);
 assert.equal(fixtures.length,next.length);assert.ok(next.every((o,i)=>o.y<fixtures[i].y&&o.y-o.h/2>r.height+3.45));
});
test('vault arches are batched and keep the layout untouched',()=>{
 const g=new T.Group(),M={steel:new T.MeshStandardMaterial(),dark:new T.MeshStandardMaterial(),rock:new T.MeshStandardMaterial(),pink:new T.MeshBasicMaterial()};
 const c=JSON.stringify(buildCollisions()),f=attachArchiveRockVault(T,r,g,M,{compact:true});
 assert.equal(f.stats.arches,4);assert.ok(f.stats.triangles<1110&&f.stats.batches===4);
 assert.equal(JSON.stringify(buildCollisions()),c);f.dispose();assert.equal(g.children.length,0);
});
