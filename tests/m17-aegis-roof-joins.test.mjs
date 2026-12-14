import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {ZONES} from '../dist/m17-zones-data.js';

const asset=(file)=>readFileSync(new URL('../dist/assets/m17/'+file,import.meta.url));
test('le double toit est résorbé dans la vue de place, mais la mansarde reste en place',async()=>{
 const raw=gunzipSync(asset('zone-3.glb.gz'));assert.equal(raw.length,ZONES[2].bytes);
 const {scene}=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length),'');
 scene.position.y=12;
 scene.traverse(m=>{if(m.isMesh)m.material.side=T.DoubleSide;});
 scene.updateMatrixWorld(true);
 const camera=new T.PerspectiveCamera(63,1280/720,.075,750);
 camera.position.set(-80.8,14.8,53.8);camera.lookAt(-62.5,15,41);camera.updateMatrixWorld();
 function line(x,y){
  const r=new T.Raycaster();r.setFromCamera(new T.Vector2(x/640-1,1-y/360),camera);r.far=170;
  return r.intersectObject(scene,true);
 }
 // In the old GLB these respectively hit the floating horizontal coping and the tall raw party wall.
 assert.equal(line(395,133).length,0);
 assert.equal(line(367,113).length,0);
 const retained=line(402,152);
 assert.ok(retained.some(h=>h.object.name.includes('Zinc_toiture')));
 assert.ok(retained[0].point.y>26.9);
});
test('les seuils de la place, les éclairages et les collisions ne bougent pas',()=>{
 const z=ZONES[2];assert.equal(z.colliders.length,53);assert.ok(z.triangles<61000);
 assert.equal(createHash('sha256').update(JSON.stringify([z.colliders,z.lights])).digest('hex'),
  '9d7c490c11e13aee8f25f126c9a50c44a2f2709d4d4631976500e834a66a8d76');
 assert.ok(asset('aegis-zinc-jonction-compact.webp').length<36*1024);
 const kit=readFileSync(new URL('../art/m17/kit.py',import.meta.url),'utf8');
 const authored=readFileSync(new URL('../art/m17/zones.py',import.meta.url),'utf8');
 assert.match(kit,/ra=max\(ua,roof_front_cut\)/);
 assert.match(authored,/roof_front_cut=start\+6\.05/);
});
