import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const dist=(p)=>new URL('../dist/'+p,import.meta.url);
const gz=gunzipSync(readFileSync(dist('assets/m06/models/yard-freight.glb.gz')));
const glb=JSON.parse(gz.subarray(20,20+gz.readUInt32LE(12)).toString().trim());
const nodes=glb.nodes.filter(n=>Number.isInteger(n.mesh));
const materials=new Set(glb.materials.map(m=>m.name));
const box=(n)=>{
 const p=glb.meshes[n.mesh].primitives[0],v=glb.accessors[p.attributes.POSITION],t=n.translation||[0,0,0];
 assert.ok(!n.rotation&&!n.scale);return [v.min.map((e,i)=>e+t[i]),v.max.map((e,i)=>e+t[i])];
};
test('each of four static freight cars has two two-axle bogies on both live rails',()=>{
 const axles=nodes.filter(n=>n.name.startsWith('Essieu'));
 const wheels=nodes.filter(n=>n.name.startsWith('Roue à'));
 assert.equal(axles.length,16);assert.equal(wheels.length,32);
 const xs=[];
 for(const a of axles){
  const [lo,hi]=box(a);xs.push((lo[0]+hi[0])/2);
  assert.ok(Math.abs(lo[2]-97)<.0001&&Math.abs(hi[2]-98.4)<.0001);
 }
 for(const x of [-20,-4,12,28])assert.equal(xs.filter((p)=>Math.abs(p-x)<5.5).length,4);
 for(const n of wheels){
  const [lo,hi]=box(n),z=(lo[2]+hi[2])/2;
  assert.ok(Math.min(Math.abs(97-z),Math.abs(98.4-z))<.021);
  assert.ok(lo[1]>.137&&lo[1]<.141);
 }
});
test('existing collision envelopes contain the truck-free freight lot and its container',()=>{
 const parts=nodes.filter(n=>!/^(Reprise|Joint fin|Cale au dallage|Trait de|Retour du)/.test(n.name));
 for(const n of parts){
  const [lo,hi]=box(n);
  if(lo[2]>=96){assert.ok(lo[0]>=-28&&hi[0]<=38&&hi[2]<=99&&hi[1]<=4,n.name);}
  else{assert.ok(lo[0]>=21&&hi[0]<=27&&lo[2]>=78.7&&hi[2]<=81.3&&hi[1]<=2.7,n.name);}
 }
 for(const n of nodes.filter(n=>/^(Reprise|Joint fin|Trait de|Retour du)/.test(n.name)))assert.ok(box(n)[1][1]<=.02,n.name);
 for(const m of ['freightGrey','freightBlue','freightOxide','freightGreen'])assert.ok(materials.has(m));
});
test('missing Blender asset preserves the former wagon and container meshes without replay changes',()=>{
 const src=readFileSync(dist('m06-art.js'),'utf8'),layout=readFileSync(dist('m06-layout.js'),'utf8');
 assert.match(src,/case 'wagons': if\(freightLoaded\)break; for/);
 assert.match(src,/if\(freightLoaded&&o\.x===24&&o\.z===80\)break/);
 assert.match(src,/catch\(e=>\{stats\.yardFreight=\{loaded:false\}/);
 assert.match(layout,/it\('doc-wagon', 30, 92/);
});
