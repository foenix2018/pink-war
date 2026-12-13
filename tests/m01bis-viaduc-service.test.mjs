import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {VIADUC_SERVICE,VIADUC_SERVICE_FOOTPRINTS,VIADUC_GALLERY} from '../dist/m01bis-viaduc-service-plan.js';
import {attachViaductService} from '../dist/m01bis-viaduc-service.js';
import {FIELD_SECTORS,canOccupy,moveStation} from '../dist/m01bis-world.js';

test('le poste, l’échelle et les outils sont fixés au sol à leur emprise réelle',()=>{
 for(const low of [false,true]){
  const m=attachViaductService(T,new T.Group(),{low});m.updateMatrixWorld(true);
  for(const f of VIADUC_SERVICE){
   const b=new T.Box3().setFromObject(m.getObjectByName(f.id));
   assert.ok(b.min.y<(f.id==='atelier'?.12:.05)&&b.min.y>=0,f.id);
   assert.ok(Math.max(f.x-b.min.x,b.max.x-f.x)<=f.hx+.002,f.id);
   assert.ok(Math.max(f.z-b.min.z,b.max.z-f.z)<=f.hz+.002,f.id);
  }
  const b=new T.Box3().setFromObject(m.getObjectByName('Coursive d’inspection'));
  assert.ok(b.min.y>1.26&&b.max.y>3.1&&b.max.z>-93.85);
  assert.equal(VIADUC_GALLERY.y,2.16);
  let tri=0,meshes=0;
  m.traverse(o=>{if(o.isMesh){meshes++;tri+=o.geometry.attributes.position.count/3;}});
  assert.ok(meshes<12&&tri<(low?3600:5400),[meshes,tri]);
 }
});
test('les équipements bloquent marche et tirs, sans barrer la route du relais A3',()=>{
 for(const f of VIADUC_SERVICE_FOOTPRINTS){
  assert.ok(FIELD_SECTORS[15].props.includes(f));
  assert.equal(canOccupy(f[0],f[1],.29,true,true,true,true,true),false);
 }
 const p={x:51,z:-87.32};
 for(const [x,z] of [[56.82,-87.32],[58.05,-88.5],[63.2,-90.32],[65.55,-90.32],[65.55,-91.14],[74.1,-91.14],[74.1,-94.96],[79.81,-94.96],[83.32,-92.15],[86,-92.15]]){
  moveStation(p,x-p.x,z-p.z,true,true,true,true,true,true);
  assert.ok(Math.hypot(p.x-x,p.z-z)<.15,JSON.stringify(p));
 }
});
