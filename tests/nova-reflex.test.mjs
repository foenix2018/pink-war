import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createNovaSight,weaponOptic} from '../dist/weapons.js';
test('the NOVA reflex uses a two-mesh housing with a genuinely open stock aperture',()=>{
 const m={dark:new T.MeshStandardMaterial(),steel:new T.MeshStandardMaterial()};
 const sight=createNovaSight(m);sight.updateMatrixWorld(true);
 assert.equal(sight.name,'Stock optic');assert.equal(sight.children.length,2);
 const optic=weaponOptic({id:'nova'});
 assert.deepEqual([optic.y,optic.z,optic.magnification,optic.radius],[.122,-.085,1.35,.02]);
 for(const x of [-.014,0,.014])for(const dy of [-.014,0,.014]){
  const ray=new T.Raycaster(new T.Vector3(x,optic.y+dy,.25),new T.Vector3(0,0,-1));
  assert.equal(ray.intersectObject(sight,true).length,0);
 }
 const frameRay=new T.Raycaster(new T.Vector3(.028,optic.y,.25),new T.Vector3(0,0,-1));
 assert.ok(frameRay.intersectObject(sight,true).length>0);
});
