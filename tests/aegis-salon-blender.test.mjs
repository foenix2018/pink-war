import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {parsePWM} from '../dist/blender-models.js';
import {APARTMENT_TV_WALL} from '../dist/hideout-lounge-media.js';
import {makeBlenderSalon,retireLegacySalonFurniture,SALON_PLACEMENTS,SALON_BYTES} from '../dist/aegis-salon-blender.js';
import {apartmentPoint} from '../dist/aegis-apartment-v3.js';

const file=name=>readFileSync(new URL('../dist/assets/'+name,import.meta.url));
test('the authored sofa and table assemblies target the actual existing collision anchors',async()=>{
 const raw=gunzipSync(file('aegis-blender/salon.glb.gz'));assert.equal(raw.length,SALON_BYTES);
 assert.ok(file('aegis-blender/salon.glb.gz').length<50_000);
 const layout=JSON.parse(file('hideout/layout.json'));
 const wall=layout.colliders.filter(c=>c.kind==='Salon central').map(c=>apartmentPoint('salon',c));
 assert.deepEqual(SALON_PLACEMENTS.map(x=>[x.x,x.z]),wall.map(x=>[x.x,x.z]));
 assert.ok(APARTMENT_TV_WALL.x>2.70);
 const mat=new T.MeshStandardMaterial(),maps=new Map(['Cadres anthracite','Métal brossé','Tissu rose','Tissu bleu','Tissu neutre','Papier ivoire'].map(n=>[n,mat]));
 const art=await makeBlenderSalon(T,maps,{low:true,read:async()=>new Uint8Array(raw)});
 assert.equal(art.stats().assemblies,3);assert.ok(art.stats().triangles<6500);
 assert.ok(new T.Box3().setFromObject(art.root).max.y<.85);
 art.dispose();mat.dispose();
});
test('retirement edits only known low furniture batches in the original Blender mesh',()=>{
 const raw=gunzipSync(file('hideout/planque.pwm.gz'));
 const parsed=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
 const before=new Map(parsed.primitives.map(p=>[p.material,p.geometry.index?.count??0]));
 const retired=retireLegacySalonFurniture(parsed.primitives);
 assert.ok(retired.assises>1500&&retired.table>250,JSON.stringify(retired));
 assert.equal(retireLegacySalonFurniture(parsed.primitives).assises,0);
 assert.equal(retireLegacySalonFurniture(parsed.primitives).table,0);
 for(const p of parsed.primitives){
  if(['Panorama Vesper','Sol graphite','Toiture technique','Papier ivoire'].includes(p.material))assert.equal(p.geometry.index?.count??0,before.get(p.material));
  p.geometry.dispose();
 }
});
