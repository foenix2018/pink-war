import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {m17IphoneBudget} from '../dist/m17-iphone-budget.js';
import {graphicsProfile,renderPixelRatio} from '../dist/renderer-policy.js';
import {retireLegacyInZones,zoneOwns} from '../dist/m17-zones.js';
const ua='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1';
test('N17 caps only iPhone pixels, preserves quality, adaptation and inspection',()=>{
 for(const quality of ['auto','low','high','performance','balanced']){
  const original=graphicsProfile({userAgent:ua,maxTouchPoints:5},quality);
  const mobile=m17IphoneBudget(original);
  assert.notEqual(mobile,original);assert.equal(mobile.quality,original.quality);
  assert.equal(mobile.adaptive,original.adaptive);assert.ok(mobile.maxPixels<original.maxPixels);
  const w=852,h=393;
  assert.ok(renderPixelRatio(mobile,3,w,h)<renderPixelRatio(original,3,w,h));
  assert.equal(m17IphoneBudget(original,true),original);
 }
 for(const userAgent of ['Android Mobile','Macintosh','OculusBrowser Quest','iPad']){
  const original=graphicsProfile({userAgent},'high');
  assert.equal(m17IphoneBudget(original),original);
 }
});
test('N17 actually un-submits retired instances without changing remaining transforms, order or tint',()=>{
 assert.ok(zoneOwns(-145,135));assert.ok(!zoneOwns(260,260));
 const root=new T.Group();root.position.set(1,0,1);
 const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial(),4);root.add(mesh);
 const a=[[-146,12,134],[259,17,259],[-146,21,134],[264,13,264]];
 const tints=['red','green','white','blue'].map(c=>new T.Color(c)),mat=new T.Matrix4(),col=new T.Color();
 for(let i=0;i<a.length;i++){mesh.setMatrixAt(i,mat.makeTranslation(...a[i]));mesh.setColorAt(i,tints[i]);}
 const keep=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial(),1);root.add(keep);
 keep.setMatrixAt(0,mat.makeTranslation(...a[0]));
 const result=retireLegacyInZones(T,root,o=>o===keep,{compactInstances:true});
 assert.equal(result.instances,2);assert.equal(mesh.count,2);assert.equal(keep.count,1);
 for(let i=0;i<2;i++){
  const src=i*2+1;
  mesh.getMatrixAt(i,mat);mesh.getColorAt(i,col);
  assert.deepEqual(mat.elements.slice(12,15),a[src]);
  assert.ok(Math.abs(col.r-tints[src].r)+Math.abs(col.g-tints[src].g)+Math.abs(col.b-tints[src].b)<.00001);
 }
 assert.ok(mesh.boundingSphere.radius<9,'removed scales do not leave bounds extending to world origin');
});
