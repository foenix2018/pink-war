import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.module.min.js';
import {parsePWM} from '../dist/blender-models.js';
import {gardenStairNosings,stripGardenStairNosings,renderGardenStairNosings} from '../dist/m09-stair-nosings.js';
import {DATA,linkEnds,walkSurfaces} from '../dist/m09-layout.js';

test('new treads follow the authored stair heights, outside the central walking lane',()=>{
 const plans=gardenStairNosings();
 assert.deepEqual(plans.map(p=>p.id),['bridge-meeting','meeting-core']);
 for(const {id,ux,uz,a,old,newPlates} of plans){
  const link=DATA.links.find(l=>l.id===id),b=linkEnds(link)[1],len=Math.hypot(b.x-a.x,b.z-a.z);
  assert.equal(old.length,38);
  assert.ok(newPlates.length>65);
  for(const p of newPlates){
   const x=p.x-a.x,z=p.z-a.z,s=x*ux+z*uz;
   assert.ok(s>link.startRadius+.2&&s<len-link.endRadius-.25);
   assert.ok(Math.abs(Math.abs(z*ux-x*uz)-(link.width/2-1.10))<1e-8);
   assert.ok(walkSurfaces(p.x,p.z).some(surface=>surface.id===id&&Math.abs(surface.height-p.y)<.001));
  }
 }
});

test('both Blender profiles remove exactly the 76 original rods, leaving positions and other materials intact',()=>{
 for(const profile of ['gardens','gardens-low']){
  const raw=gunzipSync(readFileSync(new URL('../dist/assets/m09/'+profile+'.pwm.gz',import.meta.url)));
  const {primitives}=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
  const g=primitives.find(p=>p.material==='ivory').geometry,p=g.getAttribute('position'),count=g.index.count;
  assert.equal(stripGardenStairNosings(T,g),1520);
  assert.equal(g.index.count,count-1520*3);
  assert.equal(g.getAttribute('position'),p);
  assert.equal(stripGardenStairNosings(T,g),0);
 }
});

test('both routes share one instanced draw with fewer triangles than before',()=>{
 const root=new T.Group(),m=renderGardenStairNosings(T,root);
 const mesh=root.children[0];
 assert.equal(root.children.length,1);
 assert.equal(m.count,146);
 assert.equal(mesh.count*mesh.geometry.getAttribute('position').count/3,876);
 m.dispose();assert.equal(root.children.length,0);
});
