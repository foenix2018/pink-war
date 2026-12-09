import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {createM03PerimeterLights,perimeterProjectors} from '../dist/m03-perimeter-lights.js';
test('six fixtures are aimed downward, clear of the retaining wall and rails',async()=>{
  const b=readFileSync(new URL('../dist/assets/m03-reconstruction/perimetre.glb',import.meta.url));
  const {scene:wall}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
  wall.updateMatrixWorld(true);
  const scene=new T.Scene(),product=createM03PerimeterLights(T,scene);
  const light=scene.children.find(o=>o.isSpotLight);
  assert.equal(scene.children.filter(o=>o.isLight).length,1);
  assert.equal(light.castShadow,false);
  assert.deepEqual(product.stats(),{count:6,lit:null});
  const ray=new T.Raycaster();
  for(const [name,,,aim] of perimeterProjectors){
    const target=new T.Vector3(...aim);
    product.update(target);
    assert.deepEqual(product.stats(),{count:6,lit:name});
    assert.ok(light.intensity>0&&light.target.position.y<light.position.y);
    const dir=target.clone().sub(light.position);
    ray.set(light.position,dir.clone().normalize());ray.far=dir.length()-.05;
    assert.equal(ray.intersectObject(wall,true).length,0,name+' : faisceau intercepté');
  }
  const fixture=scene.getObjectByName('Vesper / projecteurs de soutènement');
  fixture.updateMatrixWorld(true);
  const bounds=new T.Box3();
  for(const lamp of fixture.children.filter(o=>o.name.startsWith('Portail'))){
    bounds.setFromObject(lamp);
    assert.ok(bounds.max.x < -15.1 || bounds.min.x > 8.35,lamp.name+' dépasse dans le tunnel');
  }
  product.update({x:0,z:-105});
  assert.equal(light.intensity,0);
});
