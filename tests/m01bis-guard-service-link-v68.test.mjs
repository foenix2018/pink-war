import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,statSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GUARD_LINK,GUARD_LINK_SURFACES,makeM01GuardServiceLink,visibleGuardLink} from '../dist/m01bis-guard-service-link.js';
import {moveStation} from '../dist/m01bis-world.js';
test('ten geometric interventions stay in the surveyed corridor',()=>{
 assert.equal(GUARD_LINK.features.length,10);
 assert.equal(new Set(GUARD_LINK.features).size,10);
 for(const low of [true,false]){
  const m=makeM01GuardServiceLink(T,{low});m.root.updateMatrixWorld(true);
  const a=new T.Box3().setFromObject(m.root,true);
  const ms=m.root.children.filter(x=>x.isMesh);
  assert.equal(ms.length,5);
  assert.ok(a.min.x>=-1.855&&a.max.x<=1.855&&a.min.z>=-12.77&&a.max.z< -3.60,JSON.stringify(a));
  assert.ok(a.min.y>.001&&a.max.y<3.386,JSON.stringify(a));
  const triangles=ms.reduce((n,x)=>n+x.geometry.attributes.position.count/3,0);
  assert.ok(triangles<(low?7200:10500),String(triangles));
  m.update(0,-8);assert.ok(m.root.visible);
  m.update(0,-23);assert.equal(m.root.visible,false);
 }
});
test('all industrial finishes have distinct microrelief baked into three paired material maps',async()=>{
 const names=[];for(const m of GUARD_LINK_SURFACES)for(const k of ['albedo','normal'])names.push('./assets/m01bis/couloir68/couloir68-'+m+'-'+k+'.webp');
 const sizes=names.map(n=>new URL('../dist/'+n,import.meta.url)).map(n=>{assert.ok(existsSync(n),String(n));return statSync(n).size;});
 assert.ok(sizes.reduce((a,b)=>a+b,0)<135000);
 const link=makeM01GuardServiceLink(T,{low:true,loader:{loadAsync:async()=>new T.Texture()}});
 assert.equal(await link.ready,true);
 for(const item of link.root.children.slice(0,3)){
  assert.equal(item.material.map.colorSpace,T.SRGBColorSpace);assert.equal(item.material.normalMap.colorSpace,T.NoColorSpace);
  assert.ok(item.material.normalScale.x>.5);
 }
});
test('uninterrupted walk into the bay through both original thresholds',()=>{
 const p={x:.12,z:-2.2};const z=p.z;
 for(let i=0;i<118;i++)moveStation(p,0,-.116,false,true,false);
 assert.ok(p.z< -15.75&&Math.abs(z-p.z)>13.5&&p.x===.12,JSON.stringify(p));
 assert.equal(visibleGuardLink(17,-21),false);
});
