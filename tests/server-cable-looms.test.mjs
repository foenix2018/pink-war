import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {SERVER_LOOM_CHAPTERS,SERVER_LOOM_NAME,serverLoomPlan,attachServerCableLooms} from '../dist/server-cable-looms.js';

for(const n of SERVER_LOOM_CHAPTERS)test('N'+n+' actual racks anchor three suspended cables per route without new collisions or lights',async()=>{
 const id=String(n).padStart(2,'0'),layout=await import('../dist/m'+id+'-layout.js');
 const collisions=layout.buildCollisions(),before=JSON.stringify(collisions);
 const plans=serverLoomPlan(T,n,layout,collisions);
 assert.equal(plans.length,n===10?1:2);
 for(const {a,b,roof,cords} of plans){
  assert.equal(cords.length,3);
  assert.notDeepEqual([a.x,a.z],[b.x,b.z]);
  for(const cord of cords){
   assert.ok(cord.minY>a.y+2.35);
   assert.ok(cord.maxY<=roof);
   for(const [t,r] of [[0,a],[1,b]]){
    const p=cord.curve.getPoint(t);
    assert.ok(Math.abs(p.x-r.x)<r.w/2&&Math.abs(p.z-r.z)<r.d/2);
    assert.ok(p.y>=r.y+r.h&&p.y-(r.y+r.h)<.52);
   }
   const middle=cord.curve.getPoint(.50),shoulder=cord.curve.getPoint(.26);
   assert.ok(shoulder.y-middle.y>.20,'the harness has visibly different suspended curves');
  }
 }
 assert.equal(JSON.stringify(collisions),before);
 const root=new T.Group(),art=attachServerCableLooms(T,root,n,layout,{compact:true});
 assert.equal(art.root.name,SERVER_LOOM_NAME);
 assert.equal(art.stats.lights,0);assert.equal(art.stats.batches,plans.length*4);
 assert.ok(art.stats.triangles<5000);
 art.root.traverse(o=>{assert.ok(!o.isLight);if(o.isMesh){assert.ok(o.userData.noWorldShadow);assert.ok(o.geometry.boundingSphere.radius>0);}});
 assert.match(readFileSync(new URL('../dist/m'+id+'-art.js',import.meta.url),'utf8'),n===13?/createM13ArchiveWiring\(T,root,L,mats/:new RegExp('attachServerCableLooms\\(T,root,'+n));
 art.dispose();assert.equal(root.children.length,0);
});
test('unrelated levels do not get suspended server cables',()=>{
 assert.deepEqual(serverLoomPlan(T,1,{buildCollisions:()=>[]}),[]);
});

test('all luminous sleeves follow their assigned blue or red, and cutting a red line leaves nearby data unchanged',async()=>{
 const layout=await import('../dist/m19-layout.js'),root=new T.Group();
 const a=attachServerCableLooms(T,root,19,layout,{compact:true});
 const data=a.root.getObjectByName('ordre-stockage / signal').material;
 const power=a.root.getObjectByName('ordre-noyau / signal').material;
 assert.ok(data.color.b>data.color.r*2);
 assert.ok(power.color.r>power.color.b*2);
 const original=power.color.clone(),nearby=data.color.clone();
 assert.equal(a.setCircuitPower('ordre-noyau',false),true);
 assert.ok(power.color.r<original.r*.2&&power.color.r>power.color.b*2);
 assert.deepEqual(data.color,nearby);
 a.setCircuitPower('ordre-noyau',true);assert.deepEqual(power.color,original);
 assert.equal(a.setCircuitPower('unknown',true),false);
 a.dispose();
});
test('all routed rooms use blue or red, no residual green sleeves or extra lots',async()=>{
 for(const n of SERVER_LOOM_CHAPTERS){
  const layout=await import('../dist/m'+String(n).padStart(2,'0')+'-layout.js');
  const a=attachServerCableLooms(T,new T.Group(),n,layout,{compact:true});
  for(const o of a.root.children.filter(o=>o.name.endsWith(' / signal'))){
   const {r,g,b}=o.material.color;assert.ok(g<Math.max(r,b),o.name);
  }
  assert.equal(a.stats.batches,a.stats.routes*4);
  a.dispose();
 }
});
