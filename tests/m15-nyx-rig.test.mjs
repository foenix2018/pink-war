import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from '../dist/vendor/fflate.module.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {rigNyx} from '../dist/m15-nyx-rig.js';

test('NYX-9 GLB retains dark armour, articulated arms and both core shutters',async()=>{
 const data=gunzipSync(readFileSync(new URL('../dist/assets/enemies/NYX-9.glb.gz',import.meta.url)));
 const {scene}=await new GLTFLoader().parseAsync(data.buffer,'');
 const pose=rigNyx(scene),part=n=>scene.getObjectByName(n);
 assert.ok(part('Chassis').geometry.attributes.color.getX(0)<.1);
 pose({phase:2,action:'charge',warn:.9},1,false);
 assert.ok(part('Chassis').material.transparent);
 assert.ok(part('Arm1').rotation.z>.4);
 pose({phase:3,action:'exposed'},2,true);
 assert.equal(part('Chassis').material.opacity,1);
 for(const k of [-1,1])assert.ok(k*part('Valve'+k).position.x>.23);
 pose({phase:3,action:'lunge'},3,false);
 assert.ok(part('Arm1').rotation.x>1);
 assert.ok(part('Valve1').position.x<.05);
});
