// Le couloir du double sas doit rester ouvert : aucune paroi de roche en travers du passage des véhicules.
import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {gunzipSync} from 'node:zlib';
test('double sas : pas de roche tendue entre les deux portes',()=>{
 const b=gunzipSync(readFileSync(new URL('../dist/assets/aegis-rd/hangar-sas.glb.gz',import.meta.url))),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n).toString()),D=28+n;let vus=0;
 const lire=(i,k)=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],t=a.componentType,o=D+(v.byteOffset||0)+(a.byteOffset||0)+k*(v.byteStride||({5126:4,5122:2,5123:2,5125:4}[t]*(a.type==='VEC3'?3:1)));
  if(a.type==='SCALAR')return t===5125?b.readUInt32LE(o):b.readUInt16LE(o);return [0,1,2].map(c=>t===5126?b.readFloatLE(o+c*4):t===5122?b.readInt16LE(o+c*2)/(a.normalized?32767:1):b.readUInt16LE(o+c*2)/(a.normalized?65535:1));};
 for(const nd of j.nodes)if(nd.mesh!==undefined)for(const p of j.meshes[nd.mesh].primitives){
  if(!/^Schiste/.test(j.materials[p.material].name))continue;const S=nd.scale||[1,1,1],P=nd.translation||[0,0,0];
  for(let i=0;i<j.accessors[p.indices].count;i+=3){const T=[0,1,2].map(k=>lire(p.attributes.POSITION,lire(p.indices,i+k)).map((v,c)=>v*S[c]+P[c]));vus++;
   // rayon le long du couloir, à hauteur d'œil, à cinq largeurs
   for(const x of [-11,-8,-5.4,-2.5,0]){const y=2,q=(a,c)=>(c[0]-a[0])*(y-a[1])-(c[1]-a[1])*(x-a[0]),A=q(T[0],T[1]),B=q(T[1],T[2]),C=q(T[2],T[0]);if(!(A>0&&B>0&&C>0||A<0&&B<0&&C<0))continue;const z=(T[0][2]*B+T[1][2]*C+T[2][2]*A)/(A+B+C);assert.ok(z<54.9||z>74,`roche dans le couloir à x ${x}, z ${z.toFixed(2)}`);}}}
 assert.ok(vus>10000);
});
