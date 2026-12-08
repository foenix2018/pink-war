import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {extensionObstacles,INTERACTIONS,DOORS} from '../dist/m01-extension-layout.js';
import {M01_LIFT_VISUAL,M01_LIFT_SERVICE} from '../dist/m01-archive-occupancy.js';
import {streamM01LiftStation} from '../dist/m01-blender-archives-copies.js';

const source=readFileSync(new URL('../dist/assets/m01-workshop/archives-monte-charge.glb.gz',import.meta.url));
const raw=gunzipSync(source);
const load=()=>new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'').then(r=>r.scene);

test('lift surround does not intersect the door opening, and the sole new collider is off-axis',async()=>{
 const lift=DOORS.find(o=>o.id==='monte-charge'),open=extensionObstacles({open:['monte-charge']});
 assert.deepEqual([lift.fixed,lift.centre,lift.width,lift.height],[42,-80,3,2.6]);
 assert.ok(extensionObstacles().some(o=>o.door===lift.id));
 assert.ok(!open.some(o=>o.door===lift.id));
 const pack=await load(),node=pack.getObjectByName('LiftStation');
 pack.updateMatrixWorld(true);
 for(const x of [-1.485,-.8,0,.8,1.485])for(const y of [.10,.65,1.12,1.68,2.58]){
  const ray=new T.Raycaster(new T.Vector3(x,y,-1),new T.Vector3(0,0,1),0,1.7);
  assert.deepEqual(ray.intersectObject(node,true),[],JSON.stringify({x,y}));
 }
 const hit=open.find(o=>o.kind==='lift-service-cabinet');
 assert.deepEqual([hit.x,hit.z,hit.hx,hit.hz,hit.height],[M01_LIFT_SERVICE.x,M01_LIFT_SERVICE.z,M01_LIFT_SERVICE.hx,M01_LIFT_SERVICE.hz,M01_LIFT_SERVICE.height]);
 assert.ok(hit.z+hit.hz<lift.centre-lift.width/2);
 const command=INTERACTIONS.find(i=>i.id==='monte-charge');
 assert.deepEqual([command.x,command.z],[40.4,-82.6]);
 assert.ok(source.byteLength<19000);
});

test('static lift trim uses the visual anchor and failed loading never removes the surround fallback',async()=>{
 for(const success of [true,false]){
  const world=new T.Scene(),root=new T.Group();world.add(root);
  const fallback=new T.Group();root.add(fallback);
  let num=0;
  const kit=streamM01LiftStation(T,root,[{o:M01_LIFT_VISUAL,fallback}],{low:true,load:async()=>{num++;if(!success)throw Error('offline');return load();}});
  kit.update({x:-24,z:-80});await new Promise(r=>setImmediate(r));assert.equal(num,0);
  kit.update({x:40,z:-81});await new Promise(r=>setImmediate(r));
  assert.equal(num,1);assert.equal(kit.stats().state,success?'ready':'fallback');assert.equal(fallback.visible,!success);
  if(!success)continue;
  assert.equal(kit.stats().meshes,3);
  assert.ok(kit.stats().triangles<1250);
  const pose=new T.Matrix4(),p=new T.Vector3(),axis=new T.Vector3(0,0,-1);
  root.children.at(-1).children[0].getMatrixAt(0,pose);p.setFromMatrixPosition(pose);
  assert.ok(Math.abs(p.x-M01_LIFT_VISUAL.x)<.001&&p.z===M01_LIFT_VISUAL.z);
  assert.ok(axis.transformDirection(pose).x<-.99);
 }
});
