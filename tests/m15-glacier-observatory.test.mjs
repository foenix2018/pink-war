import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {alpineActualHeight} from '../dist/m15-alpine-station.js';
import {m15GlacierDome,attachM15GlacierDome} from '../dist/m15-glacier-observatory.js';
import {buildCollisions} from '../dist/m15-layout.js';
test('thermal dome seats directly on existing folded Archives roof footprint',()=>{
 for(const low of [false,true]){
  const d=m15GlacierDome(low),shell=d.shell.flat();
  const r=d.roofRoom; assert.equal(r.id,'archives');
  assert.ok(d.sockets[0].every(([x,y,z])=>Math.abs(x-r.x)<r.w/2&&Math.abs(z-r.z)<r.d/2&&Math.abs(y-alpineActualHeight(r,x,z))<.04));
  assert.ok(shell.every(([x,y,z])=>Math.abs(x-r.x)<r.w/2&&Math.abs(z-r.z)<r.d/2&&y>alpineActualHeight(r,x,z)));
  assert.ok(d.finial[1]>shell.at(-1)[1]);
 }
});
test('faceted transparent glazing redirects no routes or colliders',()=>{
 const g=new T.Group(),M={steel:new T.MeshStandardMaterial(),dark:new T.MeshStandardMaterial(),pink:new T.MeshBasicMaterial()};
 const c=JSON.stringify(buildCollisions()),f=attachM15GlacierDome(T,g,M,{compact:true});
 assert.equal(f.stats.panes,128);assert.ok(f.stats.triangles<1100&&f.stats.batches<=6);
 assert.equal(g.children.filter(o=>o.material.transparent).length,1);
 assert.equal(JSON.stringify(buildCollisions()),c);f.dispose();assert.equal(g.children.length,0);
});
