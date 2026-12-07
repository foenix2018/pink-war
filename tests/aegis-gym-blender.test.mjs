import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {parsePWM} from '../dist/blender-models.js';
import {createGymFinish} from '../dist/aegis-gym-art.js';
import {makeBlenderGym,retireLegacyRower,GYM_BYTES,GYM_PLACEMENTS} from '../dist/aegis-gym-blender.js';
import {FITNESS_PROGRAMS} from '../dist/hideout-fitness.js';

const file=name=>readFileSync(new URL('../dist/assets/'+name,import.meta.url));
test('three lightweight Blender assets fit the unchanged gym footprint and rower anchors',async()=>{
 const raw=gunzipSync(file('aegis-blender/gym.glb.gz'));assert.equal(raw.length,GYM_BYTES);
 assert.ok(file('aegis-blender/gym.glb.gz').length<72_000);
 const {x,z}=FITNESS_PROGRAMS.rower.anchor;
 assert.deepEqual(GYM_PLACEMENTS[2],{id:'gym-rower',x,z});
 const maps=new Map(['Cadres anthracite','Métal brossé','Tissu bleu','Papier ivoire','Cuir et joints'].map(n=>[n,new T.MeshStandardMaterial()]));
 const art=await makeBlenderGym(T,maps,{low:true,read:async()=>new Uint8Array(raw)});
 const box=new T.Box3().setFromObject(art.root),s=art.stats();
 assert.equal(s.assemblies,3);assert.ok(s.batches<=7&&s.triangles<10_000,JSON.stringify(s));
 assert.ok(box.min.x>4.65&&box.min.y>=0&&box.min.z>=3.50&&box.max.x<10.62&&box.max.y<1.12&&box.max.z<10.87,JSON.stringify(box));
 art.dispose();for(const m of maps.values())m.dispose();
});
test('replace the rich service furniture only when the pack loads',async()=>{
 await assert.rejects(makeBlenderGym(T,new Map(),{bytesTask:Promise.resolve(null)}),/Missing gym binary/);
 const legacy=createGymFinish(T,new Map()),active=createGymFinish(T,new Map(),{blender:true});
 assert.ok(legacy.snapshot().triangles>active.snapshot().triangles);
 assert.deepEqual(active.snapshot().mobilityMats,2);
 legacy.dispose();active.dispose();
});
test('rower retirement cuts only furniture triangles, and leaves room surfaces and signage intact',()=>{
 const raw=gunzipSync(file('hideout/planque.pwm.gz'));
 const parsed=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
 const before=new Map(parsed.primitives.map(p=>[p.material,p.geometry.index?.count??0]));
 const retired=retireLegacyRower(parsed.primitives);
 assert.ok(retired>=3000&&retired<23000,String(retired));
 assert.equal(retireLegacyRower(parsed.primitives),0);
 for(const p of parsed.primitives){
  if(['Panorama Vesper','Sol graphite','Toiture technique','Néon blanc'].includes(p.material))assert.equal(p.geometry.index?.count??0,before.get(p.material));
  p.geometry.dispose();
 }
});
