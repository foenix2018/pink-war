import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {moveStation, canOccupy, stepStation, greenhouseLiftY, LIFT_X, LIFT_DEPTH, GREENHOUSE_END} from '../dist/m01bis-world.js';
async function mesh(file,max){
 const b=readFileSync(new URL('../dist/assets/m01bis/'+file+'.glb',import.meta.url));
 assert.ok(b.length<max,`budget: ${b.length}`);
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);return scene;
}
const old=Array(8).fill(true);
test('greenhouse must load and open before the physical archive threshold may be crossed',()=>{
 assert.ok(!canOccupy(119.15,-41.50,.29,...old,false,false));
 assert.ok(canOccupy(119.15,-41.50,.29,...old,true,false));
 for (const x of [115,117.7,120.8,123])assert.ok(!canOccupy(x,-41.50,.29,...old,true,false));
 assert.ok(!canOccupy(124.7,-29.44,.29,...old,true,false),'plant beds remain solid');
});
test('both arrivals can walk to the call panel, but cannot enter the empty shaft',()=>{
 for(const character of ['ghju','lylu']){
  const p={x:119.15,z:-42.69}, label=()=>character+': '+JSON.stringify(p);
  const go=(x,z,gate=false)=>moveStation(p,x-p.x,z-p.z,...old,true,gate);
  go(119.15,-39.4);assert.ok(Math.abs(p.z+39.4)<.02,label());assert.equal(stepStation(24,p),25);
  go(119.48,-20.3);go(118.61,-19.35);assert.equal(stepStation(25,p,true),26);
  go(LIFT_X,-19.35);go(LIFT_X,-16.6);assert.ok(p.z<-18.5,label());
  go(LIFT_X,-16.6,true);assert.equal(stepStation(26,p),27);
  go(115.34,-16.2,true);assert.equal(stepStation(27,p,true),28,label());
  assert.equal(stepStation(GREENHOUSE_END,p,true),GREENHOUSE_END);
 }
});
test('vault, archive threshold, lift and deck are real geometry at their runtime coordinates',async()=>{
 const arch=await mesh('archives-vegetales',1600000),site=await mesh('grande-serre',1450000);
 const parts=(o,prefix)=>o.children.filter(obj=>obj.name.startsWith(prefix));
 const deck=parts(site,'Cabine10_'),doors=site.children.filter(o=>/^Lift10[GD]_/.test(o.name)),sas=arch.children.filter(o=>/^Sas10[GD]_/.test(o.name));
 assert.ok(doors.length>=4&&deck.length>=3&&sas.length>=4);
 const ray=(p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far);
 assert.ok(ray([119.15,1.4,-42.48],[0,0,1],2).intersectObjects(sas,true).length>0);
 for(const z of [-41.56,-41.32,-38.9,-31.12,-24.12,-19.05]){
  const hits=ray([119.15,.42,z],[0,-1,0],.58).intersectObjects([arch,site],true);
  assert.ok(hits.some(i=>Math.abs(i.point.y-.018)<.055),`floor at ${z}`);
 }
 for(const x of [112.4,118.99,119.25,121.2,125.9]){
  assert.ok(ray([x,1.08,-16.05],[0,0,1],1.45).intersectObject(site,true).length,`rear wall at ${x}`);
 }
 const top=ray([LIFT_X,.62,-16.7],[0,-1,0],.70);
 assert.ok(top.intersectObjects(deck,true).length);
 for(const o of deck)o.position.y+=greenhouseLiftY(1);
 site.updateMatrixWorld(true);assert.equal(top.intersectObject(site,true).length,0);
 assert.ok(ray([LIFT_X,-LIFT_DEPTH+.63,-16.7],[0,-1,0],.70).intersectObjects(deck,true).length);
 assert.ok(greenhouseLiftY(.75)<greenhouseLiftY(.25));
});
