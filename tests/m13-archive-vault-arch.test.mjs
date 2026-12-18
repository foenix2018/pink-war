import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ROOMS,Y} from '../dist/m13-layout.js';
import {m13VaultPortalPlan,attachM13VaultPortal} from '../dist/m13-archive-vault-arch.js';
test('the open vault arch meets real archive opening without a locking wall',()=>{
 const r=ROOMS.find(r=>r.id==='archives'),p=m13VaultPortalPlan(r,Y);
 assert.equal(p.x,r.x+r.w/2);assert.equal(p.z,r.z);assert.ok(p.side>4);
 const root=new T.Group(),m=new Proxy({}, {get(o,k){return o[k]??=new T.MeshStandardMaterial()}});
 const calls=[];
 const s=attachM13VaultPortal(T,root,r,Y,m,{compact:true,light(x,y,z,color,intensity,distance){
  const src={x,y,z,color,intensity,distance};calls.push(src);return src;
 }});
 assert.equal(s.plates,13);assert.ok(s.batches<=4&&s.triangles<=300);
 assert.equal(s.lenses,11);assert.equal(s.lights,3);
 assert.ok(calls.every(l=>l.x>p.x&&l.distance<5&&l.intensity>0&&l.color===0xff85ad));
 assert.equal(root.children.filter(o=>o.name.endsWith('archivesLED')).length,1);
 for(const o of root.children) {
  const pos=o.geometry.getAttribute('position');
  for(let i=0;i<pos.count;i++)if(pos.getY(i)<Y+3.4)assert.ok(Math.abs(pos.getZ(i)-p.z)>=4.088);
 }
 s.dispose();assert.equal(root.children.length,0);assert.ok(calls.every(l=>l.intensity===0));
});
