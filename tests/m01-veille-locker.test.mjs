import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {INTERACTIONS,extensionObstacles} from '../dist/m01-extension-layout.js';
import {buildVeilleLocker,veilleLockerBay,VEILLE_LOCKER_OPEN} from '../dist/m01-caserne-controls.js';

test('only the room-facing Veille compartment replaces a fixed door',()=>{
  const action=INTERACTIONS.find(i=>i.id==='casier');
  const bays=extensionObstacles().filter(o=>o.kind==='lockers').map(o=>veilleLockerBay(o,action)).filter(Boolean);
  assert.equal(bays.length,1);
  assert.equal(bays[0].index,8);
  assert.ok(Math.abs(bays[0].z-69.9)<1e-8);
  assert.equal(bays[0].x,-95.9);
});

for (const low of [true,false])test(`Veille uses a door hinge without blocking access (low=${low})`,()=>{
  const action=INTERACTIONS.find(i=>i.id==='casier');
  const bay=extensionObstacles().filter(o=>o.kind==='lockers').map(o=>veilleLockerBay(o,action)).find(Boolean);
  const root=new T.Group();
  const M=Object.fromEntries(['dark','plate','paintedMetal','steel','paper'].map(k=>[k,new T.MeshStandardMaterial({name:k})]));
  const photoMaterial=new T.MeshStandardMaterial();
  const door=buildVeilleLocker(T,root,{M,bay,low,photoMaterial});
  const photo=root.children.find(c=>c.material===photoMaterial);
  assert.ok(photo&&photo.parent===root);
  const box=node=>new T.Box3().setFromObject(node);
  const before=box(photo).clone(), doorX=box(door).max.x;
  assert.ok(doorX-bay.x<.08);
  assert.ok(before.max.x<bay.x-.65);
  door.rotation.y=VEILLE_LOCKER_OPEN;
  assert.ok(box(door).max.x>doorX+.35);
  assert.ok(action.x-box(door).max.x>.6);
  assert.ok(box(photo).equals(before));
  assert.ok(root.children.filter(c=>c.isMesh).length+door.children.length<=11);
});
