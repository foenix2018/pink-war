import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createTraversal,FLOORS,INTERACTIONS} from '../dist/m06-layout.js';
const dist=(p)=>new URL('../dist/'+p,import.meta.url);
const blob=gunzipSync(readFileSync(dist('assets/m06/models/varenne-access.glb.gz')));
const bytes=blob.readUInt32LE(12);
const glb=JSON.parse(blob.subarray(20,20+bytes).toString().trim());
const nodes=glb.nodes.filter(n=>Number.isInteger(n.mesh));
const art=readFileSync(dist('m06-art.js'),'utf8');
const bbox=(n)=>{
 const p=glb.meshes[n.mesh].primitives[0],v=glb.accessors[p.attributes.POSITION],t=n.translation||[0,0,0];
 assert.ok(!n.rotation&&!n.scale);return [v.min.map((e,i)=>e+t[i]),v.max.map((e,i)=>e+t[i])];
};
function* vertices(n){
 for(const p of glb.meshes[n.mesh].primitives){
  const a=glb.accessors[p.attributes.POSITION],view=glb.bufferViews[a.bufferView],t=n.translation||[0,0,0];
  const base=28+bytes+(view.byteOffset||0)+(a.byteOffset||0);
  assert.equal(a.componentType,5126);
  for(let i=0;i<a.count;i++){const o=base+i*(view.byteStride||12);yield [blob.readFloatLE(o)+t[0],blob.readFloatLE(o+4)+t[1],blob.readFloatLE(o+8)+t[2]];}
 }
}
test('ramp cassettes and thresholds stay on the authored 4.5 m gradient',()=>{
 const f=FLOORS.find(f=>f.id==='rampe-cabine'),tr=createTraversal();
 assert.deepEqual([f.x1,f.x2,f.z1,f.z2,f.from,f.to],[-18,-8,46,50,4.5,0]);
 const tread=nodes.filter(n=>/^(Panneau antidérapant|Substrat de rampe|Barrette de grip|Selle de raccord|Gorge de raccord|Liseré de rive)/.test(n.name));
 assert.equal(tread.filter(n=>n.name.startsWith('Panneau')).length,36);
 for(const n of tread)for(const [x,y,z] of vertices(n)){
  assert.ok(x>=-18.001&&x<=-7.999&&z>=45.999&&z<=50.001,n.name);
  const a=tr.height(Math.max(-18,Math.min(x,-8)),Math.max(46,Math.min(z,50)));
  assert.ok(y-a<.016&&y-a>-.005,n.name);
 }
});
test('side guards leave a clear entry, front glass is sectional and one fixture is explicit',()=>{
 const gates=nodes.filter(n=>/^(Retour du garde-corps du palier|Ancrage vertical du retour)/.test(n.name));
 assert.equal(gates.length,10);
 for(const n of gates){const [lo,hi]=bbox(n);assert.ok(lo[2]>=50.00||hi[2]<=46.00,n.name);}
 assert.equal(nodes.filter(n=>n.name.startsWith('Vitrage transparent')).length,5);
 assert.equal(nodes.filter(n=>n.name.startsWith('Diffuseur double')).length,1);
 const it=INTERACTIONS.find(i=>i.id==='varenne');
 assert.deepEqual([it.x,it.y,it.z],[-23,4.5,48]);
 assert.match(art,/if\(varenneAccessLoaded&&f.id==='rampe-cabine'\)continue/);
 assert.match(art,/catch\(e=>\{stats.varenneAccess=\{loaded:false\}/);
});
test('station updates are event-driven without holding back controls or the animated NOX diode',()=>{
 const src=art.slice(art.indexOf('  function updateDevices('),art.indexOf('  // ---------- Signage',art.indexOf('  function updateDevices(')));
 const counts={normal:0,nox:0,archive:0,control:0},values={};
 const flag=(id,key)=>({it:{id},done:false,available:false,station:{setState(d,a){counts[key]++;values[key]=[d,a];}}});
 const n=flag('varenne','normal'),x=flag('nox','nox'),a=flag('noyau','archive'),c={it:{id:'commande'},control:{setState(){counts.control++;}}};
 const tick=new Function('devices',src+'return updateDevices;')(new Map([['varenne',n],['nox',x],['noyau',a],['commande',c]]));
 for(let k=0;k<60;k++)tick(k/60,1/60);
 assert.deepEqual(counts,{normal:1,nox:60,archive:1,control:60});
 n.available=true;tick(1,1/60);assert.deepEqual(values.normal,[false,true]);
 n.done=true;n.available=false;a.done=true;tick(61/60,1/60);
 assert.deepEqual(values.normal,[true,false]);assert.deepEqual(values.archive,[true,false]);
 assert.deepEqual(counts,{normal:3,nox:62,archive:2,control:62});
 n.done=false;a.done=false;tick(62/60,1/60);assert.deepEqual(values.normal,[false,false]);assert.deepEqual(values.archive,[false,false]);
});
