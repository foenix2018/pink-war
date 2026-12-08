import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {createM03Art} from '../../dist/m03-reconstruction-art.js';
import {m03RecordedMix} from '../../dist/m03-recorded-audio.js';
globalThis.self=globalThis;
// Tests inspect geometry and transforms, not browser texture pixels.
globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}});
const source=readFileSync(new URL('../../dist/assets/m03-reconstruction/usine.glb',import.meta.url));
const {scene:usine}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .parseAsync(source.buffer.slice(source.byteOffset,source.byteOffset+source.byteLength),'');
const scene=new T.Scene(),group=()=>new T.Group();
const {lights}=JSON.parse(readFileSync(new URL('../../dist/assets/m03-reconstruction/relais.json',import.meta.url)));
const art=createM03Art(T,scene,{compact:true,sector:{avenue:group(),annexe:group(),atelier:group(),
  depot:group(),ambulance:group(),mid:{usine},meta:{lights}}});
art.build();
const nodes=new Map();
usine.traverse(o=>{const name=o.userData.name||o.name;if(name.startsWith('PW_Factory'))nodes.set(name,o);});
const select=prefix=>{const n=[...nodes].find(([name])=>name.startsWith(prefix))?.[1];assert.ok(n,prefix);return n;};
const arm=select('PW_FactoryArm_0_torch'),shuttle=select('PW_FactoryShuttle_'),spark=select('PW_FactorySpark_');
const at={x:-24,z:-84};
const step=(p=at)=>{art.update(0,1/60,null,p);scene.updateMatrixWorld(true);};
assert.equal(art.stats().factory.links,15);
assert.ok(art.stats().factory.shuttle>0&&art.stats().factory.sparks>0);
step();
const start=arm.matrixWorld.clone(),initial=shuttle.matrixWorld.clone();
let flashed=false,lightFlashed=false;
for(let i=0;i<60;i++){
  step();flashed||=spark.parent.visible;
  lightFlashed||=scene.children.some(o=>o.isPointLight&&o.intensity===18&&o.distance===4);
}
assert.ok(!arm.matrixWorld.equals(start)&&!shuttle.matrixWorld.equals(initial)&&flashed&&lightFlashed);
const stopping=shuttle.matrixWorld.clone(),work=arm.matrixWorld.clone();
art.setPower('usine',false);assert.equal(spark.parent.visible,false);
for(let i=0;i<140;i++)step();
assert.ok(shuttle.matrixWorld.equals(stopping)&&!arm.matrixWorld.equals(work));
assert.equal(art.stats().factory.park,1);
assert.ok(!scene.children.some(o=>o.isPointLight&&o.intensity===18&&o.distance===4));
step({x:0,z:0});step();assert.equal(art.stats().factory.park,1);
art.setPower('usine',true);for(let i=0;i<30;i++)step();assert.ok(!shuttle.matrixWorld.equals(stopping));
const p={x:-28.1,z:-86,elevation:.134};
assert.ok(m03RecordedMix(p,0,{reconstruction:true}).sources.some(s=>s.id==='factory-drive'));
assert.ok(!m03RecordedMix(p,0,{reconstruction:true,done:['chaine']}).sources.some(s=>s.power==='factory'));
console.log('Asset Meshopt : 15 articulations, navette, étincelles, flash avec réemploi de la lumière, arrêt persistant et audio.');
