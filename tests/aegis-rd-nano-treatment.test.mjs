import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {attachTreatment,treatmentPose,TREATMENT_PLACEMENT} from '../dist/aegis-rd-nano-treatment.js';
const asset=new URL('../dist/assets/aegis-rd/nano-treatment-v4.glb.gz',import.meta.url),bytes=gunzipSync(readFileSync(asset));
test('N-07 is the compact authored Blender V4 with all native motion groups',()=>{
 assert.equal(bytes.toString('ascii',0,4),'glTF');assert.equal(bytes.readUInt32LE(8),bytes.length);
 assert.ok(bytes.length<4_100_000);assert.ok(readFileSync(asset).length<800_000);
 const json=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12))),groups=new Set(json.nodes.map(n=>n.extras?.groupe));
 for(const id of [1,2,3,4,5,7,8,9,10,12,13,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33])assert.ok(groups.has(id),'missing group '+id);
 assert.ok(json.materials.some(m=>m.name==='floor'));assert.equal(TREATMENT_PLACEMENT.yaw,-Math.PI/2);
});
test('N-07 discard fragments move from intake to independent bin; liquid and electricity levels are separate',()=>{
 const s={mode:'recycle',progress:.26,time:1,tankFill:.25,energyFill:.75,wasteFill:.30};
 const a=treatmentPose(23,s),b=treatmentPose(23,{...s,progress:.49});
 assert.ok(a.visible&&b.visible);assert.ok(b.translate[0]<a.translate[0]);assert.ok(b.translate[1]<a.translate[1]);assert.equal(treatmentPose(23,{...s,progress:.9}).visible,false);
 assert.equal(treatmentPose(20,s).scale[2],.25);assert.equal(treatmentPose(26,s).scale[2],.75);assert.equal(treatmentPose(24,s).scale[2],.3);
});
test('N-07 manufacture and dispatch travel on actual carrier path into selected numbered shelf',()=>{
 const s={mode:'print',progress:1,block:0,bay:2};
 const product=treatmentPose(5,s),shuttle=treatmentPose(8,s),fork=treatmentPose(17,s);
 assert.ok(product.visible);assert.equal(treatmentPose(7,s).visible,false);
 assert.deepEqual(product.translate,[2.4,-1.47,1.4]);assert.deepEqual(shuttle.translate,[1.17,-1.47,0]);
 assert.equal(fork.translate[2],1.4);assert.ok(fork.translate[0]<1.23);assert.equal(treatmentPose(5,{...s,progress:0}).visible,false);
});
let three=new URL('../dist/vendor/three.core.min.js',import.meta.url),loader=new URL('../dist/vendor/s19-gltf-loader.js',import.meta.url);
if(!existsSync(three)){three=new URL('../../game/dist/vendor/three.core.min.js',import.meta.url);loader=new URL('../../game/dist/vendor/s19-gltf-loader.js',import.meta.url);}
test('N-07 real GLTF loader, merged batches, sleeping and disposal',{skip:!existsSync(three)||!existsSync(loader)?'sparse checkout excludes engine; run in complete repo':false},async()=>{
 const T=await import(three.href),{GLTFLoader}=await import(loader.href);
 const source=(await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene;
 const rd=new T.Group(),c=await attachTreatment(T,rd,{loadAsset:async()=>({root:source,byteLength:bytes.length}),low:true});
 assert.equal(rd.children.length,1);const initial=c.snapshot();assert.equal(initial.triangles,89_271);assert.equal(initial.vertices,134_598);assert.equal(initial.batches,80);
 assert.equal(initial.active,false);assert.equal(initial.visible,false);
 const bounds=new T.Box3().setFromObject(c.root);assert.ok(bounds.min.x>22.4&&bounds.max.x<29.6&&bounds.min.z>37&&bounds.max.z<56,JSON.stringify(bounds));
 const slats=c.root.getObjectByName('N-07 / groupe 25').children[0].geometry.attributes.position;const slatsBefore=Array.from(slats.array);
 for(let i=0;i<100;i++)c.update(.1,true,{visible:true});
 assert.ok(c.snapshot().beltTravel>0);assert.notDeepEqual(Array.from(slats.array),slatsBefore,'the actual steel lamella vertex buffer advances');
 assert.equal(c.snapshot().batches,80,'moving slats do not add a batch');
 for(let i=0;i<550;i++)c.update(.1,true,{visible:true});const running=c.snapshot();assert.ok(running.stockedBlocks>=1);assert.ok(running.visualLedger.gridImported>running.visualLedger.recoveredEnergy);
 c.update(0,false,{visible:true});const stopped=c.snapshot(),slatsStopped=Array.from(slats.array);for(let i=0;i<120;i++)c.update(.1,false,{visible:true});assert.deepEqual(Array.from(slats.array),slatsStopped,'metal slats remain still when the machine is stopped');assert.equal(c.snapshot().time,stopped.time);assert.equal(c.snapshot().progress,stopped.progress);
 c.root.traverse(o=>{if(o.isPoints)assert.equal(o.visible,false);if(o.isMesh&&o.material?.emissive?.getHex()!==0&&o.material?.emissive)assert.equal(o.material.emissiveIntensity,0);});
 c.update(1,true,{visible:false});assert.equal(c.root.visible,false);assert.ok(c.snapshot().time>stopped.time);assert.equal(c.snapshot().active,true);c.update(0,false,{visible:false});const asleep=c.snapshot().time;c.update(1,false,{visible:false});assert.equal(c.snapshot().time,asleep);
 c.dispose();assert.equal(rd.children.length,0);
});
