import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {loadAegisCommandKit,COMMAND_BYTES,createOperationsArt,OFFICE_DESKS} from '../dist/aegis-operations-art.js';

test('two authored models fit sixteen office placements without changing the map',async()=>{
 const packed=readFileSync(new URL('../dist/assets/aegis-blender/commandement.glb.gz',import.meta.url));
 const raw=gunzipSync(packed);assert.equal(raw.length,COMMAND_BYTES);assert.ok(packed.length<35_000);
 const kit=await loadAegisCommandKit(async()=>new Uint8Array(raw));
 assert.deepEqual(OFFICE_DESKS.map(d=>[d.z,d.seatZ]),[...Array.from({length:5},()=>[-10.55,-9.75]),...Array.from({length:3},()=>[8.48,9.26])]);
 const active=createOperationsArt(T,new Map(),{low:true,commandKit:kit});
 const fallback=createOperationsArt(T,new Map(),{low:true,commandKit:{mount(){throw Error('offline');}}});
 const a=active.snapshot(),b=fallback.snapshot();
 assert.equal(a.commandBlender.assemblies,16);assert.ok(a.commandBlender.batches<=6);
 assert.ok(a.commandBlender.triangles<19_000,JSON.stringify(a.commandBlender));
 assert.equal(b.commandBlender,null);assert.equal(a.officeDesks,b.officeDesks);
 assert.equal(a.clinicalStations,b.clinicalStations);
 const getMap=art=>art.root.children.find(n=>n.name==='AEGIS / plan-relief');
 const mapRange=art=>new T.Box3().setFromObject(getMap(art));
 assert.ok(mapRange(active).equals(mapRange(fallback)));
 kit.dispose();active.dispose();fallback.dispose();
});
