import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from '../dist/vendor/fflate.module.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {makePrimeArt} from '../dist/m20-prime-art.js';
import {PRIME_FEEDS,PRIME_RINGS,PRIME_POSITION} from '../dist/m20-prime-rules.js';
test('Blender Prime keeps the target fixed through attacks, phases and shutdown',async()=>{
 const data=gunzipSync(readFileSync(new URL('../dist/assets/enemies/Convergence-Prime.glb.gz',import.meta.url)));
 const {scene}=await new GLTFLoader().parseAsync(data.buffer,'');
 const art=makePrimeArt(T,new T.Scene(),{low:true});
 assert.ok(art.attach(scene));
 const parts={};
 for(const phase of [1,2,3,4]){
  for(const p of PRIME_FEEDS)parts[p.id]=phase===1?p.hp:0;
  for(const p of PRIME_RINGS)parts[p.id]=phase<=2?p.hp:0;
  const attack={type:['','ray','pulse','decoy-ray',''][phase],start:1,fireAt:2,x:150,z:-68,y:12};
  art.update({phase,parts,attack},1.9,{state:'locked'});
  assert.equal(art.root.visible,phase!==4);
  const reactor=scene.getObjectByName('Reactor');
  assert.ok(reactor.getWorldPosition(new T.Vector3()).distanceTo(new T.Vector3().copy(PRIME_POSITION))<1e-5);
  assert.ok(scene.getObjectByName('Gauntlet1').rotation.x<-.09);
  let count=0,tri=0;
  art.root.traverseVisible(o=>{if(o.isMesh){count++;tri+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});
  console.log({phase,count,tri});
  assert.ok(count<90&&tri<22000);
 }
});
