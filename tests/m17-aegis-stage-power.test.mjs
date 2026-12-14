import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {structuralMetalUV} from '../dist/m17-structural-metal.js';
import {ZONES} from '../dist/m17-zones-data.js';

const path=name=>new URL('../'+name,import.meta.url);
test('les traversées de la place passent sous les pavés ; seules les émergences sont visibles',()=>{
 const s=readFileSync(path('art/m17/zones.py'),'utf8');
 const body=s.split('def _aegis_stage_power(F):')[1].split('def _aegis_forecourt(F):')[0];
 assert.match(body,/fourreaux sous la chaussée/);
 assert.doesNotMatch(s,/\(9.0, \.06, -16.6\)|\(-11.0, \.06, -12.0\)/);
 const raw=gunzipSync(readFileSync(path('dist/assets/m17/zone-3.glb.gz')));
 assert.equal(raw.length,ZONES[2].bytes);
 const n=raw.readUInt32LE(12),g=JSON.parse(raw.toString('utf8',20,20+n));
 const m=g.materials.findIndex(o=>o.name==='Zinc galvanisé Vesper');
 assert.ok(m>=0);
 const primitive=g.meshes.flatMap(o=>o.primitives).find(p=>p.material===m);
 const acc=g.accessors[primitive.attributes.POSITION],view=g.bufferViews[acc.bufferView];
 const pos=28+n+(acc.byteOffset??0)+(view.byteOffset??0);
 const points=Array.from({length:acc.count},(_,i)=>[0,4,8].map(o=>raw.readFloatLE(pos+i*(view.byteStride??12)+o)));
 for(const [x,z] of [[-86.60,54],[-82,34],[-64.75,44.42],[-64.75,48.54]]){
  assert.ok(points.some(p=>Math.abs(p[0]-x)<.20&&Math.abs(p[2]-z)<.20&&p[1]>.05&&p[1]<.073));
 }
 assert.ok(points.some(p=>p[1]>.76&&p[1]<.83&&Math.abs(p[0]+56.4)<1.17));
 assert.ok(ZONES[2].triangles<61000);
});
test('les platines et trappes du niveau 17 ne lisent pas toutes le même pixel galvanisé',()=>{
 const uv=(x,y,z,axis)=>structuralMetalUV(1,x,y,z,axis,'aegis');
 assert.notDeepEqual(uv(-86.6,.062,54,0),uv(-64.75,.062,48.54,0));
 for(const center of [[-86.6,.062,54],[-64.75,.062,48.54],[-55.5,.75,46.8]]){
  for(const axis of [0,1,2]){
   const p=uv(...center,axis);
   assert.ok(p[0]>.512&&p[0]<.988&&p[1]>.012&&p[1]<.488);
  }
 }
});
