import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ROOMS,WALKTHROUGH,buildCollisions,DOORS} from '../dist/m10-layout.js';
import {CROWN_HUB,CROWN_LAB_PODS,buildHelixCrownIcon,buildHelixLabPods,buildHelixLobbyCanopy} from '../dist/m10-crown-icon.js';
const materials=()=>{const p=new Map();return new Proxy({},{get:(o,k)=>{if(!p.has(k))p.set(k,new T.MeshStandardMaterial({name:k}));return p.get(k);}});};
test('crown and optical cage fit in or above the existing protected node',()=>{
  const area=buildCollisions({open:DOORS.map(d=>d.id)}).find(o=>o.kind==='anchor-base'),c=CROWN_HUB;
  assert.equal(area.x,c.x);assert.equal(area.z,c.z);assert.equal(area.y,c.y);
  assert.ok(c.helixStart>area.height&&c.ringBottom>area.height);
  assert.ok(c.helixTop<c.cageTop);
  for(const p of WALKTHROUGH)assert.ok(Math.hypot(p.x-c.x,p.z-c.z)>Math.max(area.hx,area.hz));
  const parent=new T.Group(),icon=buildHelixCrownIcon(T,parent,{M:materials(),low:true});
  assert.equal(icon.stats().prongs,9);assert.equal(icon.stats().glassPanels,24);
  assert.ok(icon.stats().batches<=10&&icon.stats().triangles<18000);
  // At Kessler's three-metre display, cladding must remain behind the screen's
  // front plane, not conceal the hologram with the otherwise wider base.
  parent.traverse(node=>{
    if(!node.isMesh||node.name!=='HELIX / Couronne · enveloppe et ailerons')return;
    const p=node.geometry.attributes.position;
    for(let i=0;i<p.count;i++){
      if(Math.abs(p.getX(i))<=1.65&&p.getY(i)>.15&&p.getY(i)<3.50)assert.ok(p.getZ(i)<6.79);
    }
  });
  const optic=parent.getObjectByName('HELIX / Double hélice · chambre optique');
  icon.update(3,1);assert.ok(optic.visible);
  icon.update(45,0);assert.ok(!optic.visible);
  icon.dispose();assert.equal(parent.children.length,0);
});
test('both housings sit on room roofs and the lobby canopy stays overhead',()=>{
  for(const p of CROWN_LAB_PODS){
    const r=ROOMS.find(r=>r.id===p.id);
    assert.ok(p.x-p.rx>r.x1&&p.x+p.rx<r.x2);
    assert.ok(p.z-p.rz>r.z1&&p.z+p.rz<r.z2);
    assert.ok(Math.abs(r.y+4.2-p.y)<.02);
  }
  const parent=new T.Group(),M=materials(),d=buildHelixLabPods(T,parent,M,{low:true});
  assert.equal(d.stats().strips,4);assert.ok(d.stats().triangles<15000);
  d.dispose();assert.equal(parent.children.length,0);
  const canopy=buildHelixLobbyCanopy(T,parent,M,{low:true});
  const box=new T.Box3().setFromObject(parent);
  assert.ok(box.min.y>13.4&&box.max.y<15.6&&box.max.z< -10);
  canopy.dispose();assert.equal(parent.children.length,0);
});
