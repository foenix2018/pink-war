import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {Assembly} from '../dist/geo.js';
import {QUIET_RELAYS,quietRelayColliders} from '../dist/m20-farewell-rules.js';
import {quietCabinetProfile,mountQuietCabinet} from '../dist/m20-quiet-cabinets.js';

test('both final manual controls have distinct cabinet shapes grounded in their original footprints',()=>{
 const skin=new T.MeshStandardMaterial(),unit=new T.BoxGeometry(1,1,1);
 const anchors=quietRelayColliders(),variants=[];
 QUIET_RELAYS.forEach((relay,i)=>{
  const kit=new Assembly(),root=new T.Group();
  variants.push(mountQuietCabinet(T,kit,relay,{unit,dark:skin,steel:skin,copper:skin,concrete:skin,decking:skin,compact:true}));
  kit.build(root);
  const c=anchors[i],b=new T.Box3().setFromObject(root,true);
  assert.ok(b.min.x>=c.x-c.hx&&b.max.x<=c.x+c.hx);
  assert.ok(b.min.z>=c.z-c.hz&&b.max.z<=c.z+c.hz);
  assert.ok(b.min.y>=c.y&&b.min.y<c.y+.003&&b.max.y<c.y+c.height);
  assert.equal(quietCabinetProfile(relay).sign,Math.sign(relay.face.x-relay.x));
  assert.deepEqual(root.children.map(o=>o.isMesh),[true]);
  for(const mesh of root.children)mesh.geometry.dispose();
 });
 assert.equal(new Set(variants).size,2);
 assert.deepEqual(QUIET_RELAYS.map(r=>r.delay),[24,28]);
 unit.dispose();skin.dispose();
});
