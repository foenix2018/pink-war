import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {POWER_LOOM_CHAPTERS,machinePowerLoomPlan} from '../dist/machine-power-loom-plan.js';
import {attachServerCableLooms} from '../dist/server-cable-looms.js';
const counts={6:3,8:2,19:1,20:2};
for(const n of POWER_LOOM_CHAPTERS)test('N'+n+' power runs connect stationary equipment, hold clearance and preserve layout',async()=>{
 const id=String(n).padStart(2,'0'),layout=await import('../dist/m'+id+'-layout.js');
 const collisions=layout.buildCollisions(),before=JSON.stringify(collisions);
 const routes=machinePowerLoomPlan(T,n,layout,collisions);
 assert.equal(routes.length,counts[n]);
 for(const r of routes){
  assert.equal(r.color,'red');assert.ok(r.cords.length>=2);
  for(const cord of r.cords){
   assert.ok(cord.minY>r.floor+2.35);
   assert.ok(cord.maxY<=r.roof);
   for(const [t,p] of [[0,r.a],[1,r.b]]){
    const mount=cord.curve.getPoint(t);
    assert.ok(Math.hypot(mount.x-p.x,mount.z-p.z)<.24);
    assert.ok(Math.abs(mount.y-p.y)<.022);
   }
  }
 }
 assert.equal(JSON.stringify(collisions),before);
 const kit=attachServerCableLooms(T,new T.Group(),n,layout,{compact:true,machines:true});
 assert.equal(kit.stats.machineRoutes,counts[n]);
 assert.equal(kit.root.children.filter(o=>o.userData.loomType==='machine-power').length,counts[n]*4);
 assert.equal(kit.stats.lights,0);assert.ok(kit.stats.triangles<9000);
 for(const r of routes){
  const lamp=kit.root.getObjectByName(r.id+' / signal').material,lit=lamp.color.clone();
  assert.ok(lit.r>lit.b*2);
  assert.equal(kit.setCircuitPower(r.id,false),true);assert.ok(lamp.color.r<lit.r*.2);
  kit.setCircuitPower(r.id,true);assert.deepEqual(lamp.color,lit);
 }
 kit.dispose();
 const code=readFileSync(new URL('../dist/m'+id+'-art.js',import.meta.url),'utf8');
 assert.match(code,/machines:true/);
 if(n!==8)assert.match(code,/setCircuitPower/);
});
test('N06 switches map independently to each branch according to the authored disj IDs',()=>{
 const js=readFileSync(new URL('../dist/m06-art.js',import.meta.url),'utf8');
 for(const [breaker,route] of [['disj-1','fonderie-brutes-sortie'],['disj-2','fonderie-brutes-aval'],['disj-3','fonderie-brutes-amont']]){
  assert.ok(js.includes(`['${breaker}','${route}']`));
 }
 assert.match(js,/!line\.cuts\.has\(breaker\)/);
});
