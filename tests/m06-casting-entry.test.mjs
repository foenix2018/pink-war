import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const dist=(p)=>new URL('../dist/'+p,import.meta.url);
const gz=gunzipSync(readFileSync(dist('assets/m06/models/casting-entry.glb.gz')));
const glb=JSON.parse(gz.subarray(20,20+gz.readUInt32LE(12)).toString().trim());
const nodes=glb.nodes.filter(n=>Number.isInteger(n.mesh));
const art=readFileSync(dist('m06-art.js'),'utf8');
const bbox=(n)=>{
 const p=glb.meshes[n.mesh].primitives[0],v=glb.accessors[p.attributes.POSITION],t=n.translation||[0,0,0];
 assert.ok(!n.rotation&&!n.scale);return [v.min.map((e,i)=>e+t[i]),v.max.map((e,i)=>e+t[i])];
};
test('floor additions stay flush, entirely inside the gate and out of its sliding plane',()=>{
 for(const n of nodes.filter(n=>/^(Dalle|Joint|Seuil|Rainure|Cadre de caniveau|Peigne|Fente|Séparateur|Marquage)/.test(n.name))){
  const [lo,hi]=bbox(n);
  assert.ok(lo[0]>=-3.80&&hi[0]<=3.86,n.name);
  assert.ok(lo[2]>=51.29&&hi[2]<=65.10&&hi[1]<=.029,n.name);
 }
 const wall=nodes.filter(n=>!(/^(Dalle|Joint|Seuil|Rainure|Cadre de caniveau|Peigne|Fente|Séparateur|Marquage|Semelle du moule|Support du moule|Moule|Fond réfractaire|Oreille|Traverse de manutention|Gousset)/.test(n.name)));
 for(const n of wall){
  const [lo,hi]=bbox(n);
  assert.ok(lo[2]>65.37&&hi[2]<65.87,n.name);
  assert.ok(hi[0]<-3||lo[0]>3||lo[1]>6,n.name);
 }
});
test('six recessed moulds and original collider positions',()=>{
 const moulds=nodes.filter(n=>n.name.startsWith('Moule'));
 assert.equal(moulds.length,6);
 for(const n of moulds){
  const [lo,hi]=bbox(n);
  assert.ok(lo[2]>48.8&&hi[2]<51.2&&hi[1]<1.20,n.name);
  assert.ok((lo[0]>=-7&&hi[0]<=-1)||(lo[0]>=5&&hi[0]<=11),n.name);
 }
 assert.match(art,/castingEntryLoaded&&o\.z===50&&\(o\.x===-4\|\|o\.x===8\)/);
 assert.ok(art.indexOf("if(o.kind==='moulds'&&castingEntryLoaded")<art.indexOf('if(FOUNDRY_OBJECT_EDITS.includes(o.kind))'));
 assert.ok(art.indexOf("if(logisticsLoaded&&o.kind==='sleepers'")<art.indexOf('if(FOUNDRY_OBJECT_EDITS.includes(o.kind))'));
 assert.match(art,/catch\(e=>\{stats\.castingEntry=\{loaded:false\}/);
});
test('lights keep exactly the former intensity and fades, with no writes during stationary play',()=>{
 const fn=art.slice(art.indexOf('  const lightWanted='),art.indexOf('  // ---------- ORDRE tactical portals'));
 const before=fn.replace('if(!s){if(l.intensity!==0)l.intensity=0;continue;}','if(!s){l.intensity=0;continue;}').replace('if(l.intensity!==intensity)l.intensity=intensity;','l.intensity=intensity;');
 const run=(s,n,a,src)=>new Function('POOL','pool','sources','stats',s+'return updatePool')(n,a,src,{});
 const src=Array.from({length:36},(_,i)=>({x:i%6*10-25,y:3+i%3,z:40+Math.floor(i/6)*6,color:i,range:8+i%6,intensity:i%5*5+10,invIntensity:10/(i%5*5+10)}));
 const check=(n)=>{
  let ac=0,bc=0;const mk=(tick)=>Array.from({length:n},()=>({s:null,level:0,l:{distance:14,_intensity:0,get intensity(){return this._intensity;},set intensity(v){tick();this._intensity=v;},position:{value:null,set(...v){this.value=v;}},color:{value:null,copy(v){this.value=v;}}}}));
  const A=mk(()=>ac++),B=mk(()=>bc++),actual=run(fn,n,A,src),reference=run(before,n,B,src);
  const state=A=>A.map(({level,s,l})=>[level,s,l.intensity,l.distance,l.position.value,l.color.value]);
  for(let i=0;i<500;i++){
   const e={x:Math.cos(i*.021)*26,y:1.75,z:56+Math.sin(i*.039)*22},dt=(i%3+1)/96;
   actual(dt,e);reference(dt,e);assert.deepEqual(state(A),state(B));
  }
  const pos={x:0,y:1.6,z:60};
  for(let i=0;i<100;i++){actual(1/60,pos);reference(1/60,pos);}
  ac=bc=0;
  for(let i=0;i<60;i++){actual(1/60,pos);reference(1/60,pos);}
  assert.deepEqual(state(A),state(B));assert.equal(ac,0);assert.equal(bc,n*60);
 };
 check(3);check(6);
});
