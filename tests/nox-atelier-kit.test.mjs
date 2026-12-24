import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {gunzipSync} from 'node:zlib';
import {NOX_KIT} from '../dist/hideout-nox-bench.js';

const glb=gunzipSync(readFileSync(new URL('../dist/'+NOX_KIT.file.slice(2),import.meta.url)));
const j=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)).toString());
const triangles=n=>j.nodes.find(x=>x.name===n).children.reduce((s,c)=>s+j.accessors[j.meshes[j.nodes[c].mesh].primitives[0].indices].count/3,0);
const emprise=n=>{const lo=[9,9,9],hi=[-9,-9,-9];for(const c of j.nodes.find(x=>x.name===n).children){const a=j.accessors[j.meshes[j.nodes[c].mesh].primitives[0].attributes.POSITION];for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],a.min[i]);hi[i]=Math.max(hi[i],a.max[i]);}}return{lo,hi};};

test('le poste de NOX livré est celui que le jeu attend, organe par organe',()=>{
 assert.equal(glb.length,NOX_KIT.size);
 for(const n of NOX_KIT.names)assert.ok(j.nodes.some(x=>x.name===n),n);
 for(const m of j.materials)assert.ok(NOX_KIT.finishes.includes(m.name),m.name);
});
test('les bras ont la longueur de leur calcul et la table garde ses cotes',()=>{
 for(const [n,l] of [['bras1',.95],['bras2',.8]]){const {lo,hi}=emprise(n);assert.ok(hi[1]>l/2&&hi[1]<l/2+.06&&lo[1]<-l/2&&lo[1]>-l/2-.06,n+' '+lo[1]+' '+hi[1]);}
 const p=emprise('poste');assert.ok(p.lo[1]>=-.002&&p.hi[1]<=3.49&&p.lo[2]>=-.67&&p.hi[2]<=.55,JSON.stringify(p));
});
test('le poste reste léger pour un téléphone',()=>{
 const total=NOX_KIT.names.reduce((s,n)=>s+triangles(n)*(['epaule','coude','poignet','bras1','bras2','chariot'].includes(n)?2:1),0);
 assert.ok(total<62000,total+' triangles');
});
test('les volumes simples ne servent que de secours',()=>{
 const s=readFileSync(new URL('../dist/hideout-nox-bench.js',import.meta.url),'utf8');
 assert.ok(/plain\.visible = false/.test(s)&&/plainTank\.visible = false/.test(s)&&/catch\(e => \{ state\.kitError/.test(s));
});
