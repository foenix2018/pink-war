import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {archiveAperture,archiveWindow,isArchiveBay,gateMotionEnvelope,refugeGateShell,gatePlaqueMount} from '../dist/m16-refuge-shell.js';
import {paintMemoryDepth} from '../dist/m16-memory-depth.js';
import {GATE,WALLS} from '../dist/m16-layout.js';
const setup=()=>{
 const root=new T.Group(),mats=Object.fromEntries(['concrete','gatePaint','wood','walnut','copper','steel','dark','warm','pink'].map(key=>[key,new T.MeshStandardMaterial()]));
 const windowGlass=new T.MeshStandardMaterial({transparent:true,side:T.DoubleSide});
 const mesh=(g,m,x,y,z)=>{const a=new T.Mesh(g,m);a.position.set(x,y,z);root.add(a);return a;};
 const box=(x,y,z,w,h,d,m)=>mesh(new T.BoxGeometry(w,h,d),mats[m],x,y,z);
 return {root,mesh,box,beam(){},light(){},windowGlass,mats,compact:true};
};
test('archives have four real vaulted apertures with continuous holding masonry',()=>{
 const bays=WALLS.filter(isArchiveBay);assert.equal(bays.length,4);
 for(const p of bays){
  const s=setup();assert.ok(archiveWindow(T,p,s));const {root}=s;root.updateMatrixWorld(true);
  const a=archiveAperture(p);assert.ok(a.half<p.w/2-1.6);
  const ray=(x,y)=>new T.Raycaster(new T.Vector3(x,y,p.z+2),new T.Vector3(0,0,-1),0,4).intersectObjects(root.children);
  const hits=ray(p.x+a.half*.17,p.y+2);
  assert.ok(hits.some(h=>h.object.name.endsWith(' / verre')));
  assert.ok(!hits.some(h=>h.object.name.includes('ouverture traversante')));
  assert.ok(ray(p.x,p.y+4.9).some(h=>h.object.name.includes('ouverture traversante')));
 }
});
test('new gate hood and covers never intersect the shutter’s full travel',()=>{
 const s=setup();refugeGateShell(T,GATE,s);s.root.updateMatrixWorld(true);
 const b=gateMotionEnvelope(GATE);
 const volume=new T.Box3(new T.Vector3(b.minX+.00001,GATE.y+.00001,b.minZ+.00001),new T.Vector3(b.maxX-.00001,b.yTop-.00001,b.maxZ-.00001));
 assert.ok(s.root.children.find(o=>o.name.includes('capot')));
 for(const mesh of s.root.children)assert.ok(!volume.intersectsBox(new T.Box3().setFromObject(mesh)),mesh.name);
});

test('both plates sit outside the shell, on continuous backings',()=>{
 for(const q of [-1,1]){
  const p=gatePlaqueMount(GATE,q);
  assert.ok((p.bodyZ-GATE.z)*q-p.depth/2<.266);
  assert.ok((p.plateZ-p.bodyZ)*q>p.depth/2);
  assert.ok((p.plateZ-p.bodyZ)*q-p.depth/2<.04);
 }
});

test('legacy interior cladding does not refill the arches',()=>{
 const bays=WALLS.filter(isArchiveBay),hits=[];
 paintMemoryDepth({box(x,y,z,w,h,d,m){
  for(const p of bays){
   const inward=p.z>70?z<p.z:z>p.z;
   if(inward&&Math.abs(z-p.z)<.65&&Math.abs(x-p.x)<archiveAperture(p).half+w/2&&y+h/2>p.y+1.10&&y-h/2<p.y+4.07)hits.push({p:p.id,m,y});
  }
 },beam(){},inst(){}},{compact:true});
 assert.deepEqual(hits,[]);
});
