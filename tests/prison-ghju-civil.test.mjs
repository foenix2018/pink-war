import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {createPrisonCivilGhju} from '../dist/prison-ghju-civil.js';

test('prison: GHJU native skinned civilian rig survives custody, handoff and hoist without changing campaign suit',async()=>{
 const b=await readFile(new URL('../dist/assets/heroes/ghju-civil-v6.glb',import.meta.url));
 const loader=new GLTFLoader(); // No pixels needed in a CPU-only joint test; WebGL browser checks use the real decoded album.
 loader.register(()=>({name:'PINK_test_no_image_decode',loadTexture:()=>Promise.resolve(new T.Texture())}));
 const scene=new T.Scene();let props=0;const {model:m}=await createPrisonCivilGhju(scene,{phone:true,load:()=>loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),''),createSidearm:()=>{props++;return new T.Group();}});
 const tick=(moving,ctx,n=26)=>{for(let i=0;i<n;i++)m.animate(i/60,moving,0,0,0,1/60,ctx);};
 assert.ok(m.root.getObjectByName('ghju-visage'));assert.ok(m.root.getObjectByName('ghju-tenue'));assert.equal(m.setLevel(6),0);assert.equal(m.equipmentLevel,0);
 m.root.visible=true;m.root.position.set(.9,0,-49);tick(false,{});assert.equal(m.snapshot().clip,'civil_idle');assert.equal(props,0);assert.equal(m.gun.visible,false);
 const idle=m.jointPositions().rightWrist;tick(true,{velocity:{x:0,y:0,z:-2},speed:2});assert.equal(m.snapshot().clip,'civil_walk');assert(idle.distanceTo(m.jointPositions().rightWrist)>.025);assert.deepEqual(m.root.position.toArray(),[.9,0,-49]);
 tick(true,{velocity:{x:0,y:0,z:-4},speed:4,sprint:true});assert.equal(m.snapshot().clip,'civil_run');
 tick(false,{receive:.8});assert.equal(props,0);m.gun.visible=true;tick(false,{defending:true,crouched:true});assert.equal(m.snapshot().clip,'civil_crouchIdle');assert.equal(m.gun.parent.name,'Hand_R');assert.equal(props,1); 
 m.gun.visible=false;m.root.rotation.y=Math.PI;m.root.position.set(-.78,1.3,-80.25);
 const points=[[.23,1.54,.12],[-.23,1.54,.12]].map(p=>new T.Vector3(...p).add(m.root.position));
 tick(false,{fall:{gripTargets:points.map(p=>p.toArray()),gripMix:1,suspensionBlend:1}});
 const j=m.jointPositions();assert.ok(j.leftWrist.distanceTo(points[0])<.005);assert.ok(j.rightWrist.distanceTo(points[1])<.005);
 assert.deepEqual(m.root.position.toArray(),[-.78,1.3,-80.25]);assert.equal(m.gun.visible,false);
 assert.equal(m.snapshot().expressions.Smile,0);m.dispose();assert.equal(scene.children.length,0);
});
