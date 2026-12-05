import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {REFUGE_VENTS} from '../dist/aegis-refuge-acoustics.js';
import {attachGalleyExhaust,exhaustLip,galleyExhaustNearby,galleyVapourSample} from '../dist/aegis-canteen-exhaust.js';
const vent=REFUGE_VENTS.find(v=>v.id==='canteen'),listener={x:vent.x,z:vent.z+2,elevation:vent.deck};

test('refractory casing uses the authored galley wall mount and can never block player headroom',()=>{
 const scene=new T.Group(),m=new T.MeshStandardMaterial(),p=attachGalleyExhaust(T,scene,vent,{low:true,dark:m,steel:m,metal:m});
 assert.deepEqual(p.snapshot(),{source:'canteen',triangles:70,batches:3,vapourAllocated:0,vapourVisible:0,maxVapour:3});
 for(const mesh of scene.children[0].children){
  const pos=mesh.geometry.getAttribute('position');
  for(let i=0;i<pos.count;i++)assert.ok(pos.getY(i)>vent.deck+2.60&&pos.getZ(i)>=vent.wallZ-.013);
 }
 assert.ok(exhaustLip(vent).z>vent.wallZ+.90);
 p.dispose();m.dispose();
});
test('steam allocates only near the same deck; disabled again off deck, capped at three cards on mobile',()=>{
 const scene=new T.Group(),m=new T.MeshStandardMaterial(),p=attachGalleyExhaust(T,scene,vent,{low:true,dark:m,steel:m,metal:m});
 for(const far of [null,{...listener,z:vent.z-2},{...listener,elevation:0},{...listener,z:vent.z+12}]){
  assert.equal(galleyExhaustNearby(vent,far),false);p.update(.57,far);
  assert.equal(p.snapshot().vapourAllocated,0);
 }
 p.update(1.37,listener);
 assert.equal(p.snapshot().vapourVisible,3);
 const lip=exhaustLip(vent);
 for(const s of scene.children[0].children.filter(o=>o.isSprite)){
  assert.ok(s.position.z>lip.z&&s.position.z<lip.z+1.66&&s.material.opacity>0&&s.material.opacity<=.27);
 }
 p.update(1.80,{...listener,elevation:0});
 assert.equal(p.snapshot().vapourVisible,0);
 assert.equal(p.snapshot().vapourAllocated,3);
 assert.ok(galleyVapourSample(.1,0).alpha<galleyVapourSample(.7,0).alpha);
 p.dispose();assert.equal(scene.children.length,0);m.dispose();
});
