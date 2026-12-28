// Rebuild the two original baked Blender meshes at pack time. Keep every
// other room and all their lightmaps unchanged; opening is only selected
// when the new Blender wing has loaded successfully.
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {lireZone} from '../../dist/m18-rendu.js';
for(const name of ['cour','grotte']){
 const src=new URL('../../dist/assets/planque/'+name+'.bin.gz',import.meta.url),b=gunzipSync(readFileSync(src));
 const h=lireZone(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),{rdPortal:true});
 delete h.pw;
 const payload=[];let offset=0;
 const put=a=>{
  const buf=Buffer.from(a.buffer,a.byteOffset,a.byteLength),at=offset,pad=(4-buf.length%4)%4;
  payload.push(buf);if(pad)payload.push(Buffer.alloc(pad));offset+=buf.length+pad;return at;
 };
 function extract(a,k,s=4,start=0){const out=new a.constructor(a.length/s*k);for(let i=0;i<a.length/s;i++)for(let j=0;j<k;j++)out[i*k+j]=a[i*s+start+j];return out;}
 for(const g of h.groups){
  const A=g.arrays,M=g.morceaux;delete g.arrays;delete g.morceaux;
  g.p=put(extract(A.position,3));g.n=put(extract(A.normal,3));g.a=put(extract(A.teinte,1,4,3));g.c=put(extract(A.teinte,3));
  const ids=new Uint32Array(g.ni);let at=0;for(const m of M){ids.set(m,at);at+=m.length;}if(at!==g.ni)throw Error('Incorrect triangle count');
  g.i=put(ids);if(A.uv)g.u=put(A.uv);if(A.uv1)g.l=put(A.uv1);if(A.vive)g.c2=put(extract(A.vive,3));
 }
 const raw=Buffer.from(JSON.stringify(h)),header=Buffer.concat([raw,Buffer.alloc((4-raw.length%4)%4,32)]),size=Buffer.alloc(4);size.writeUInt32LE(header.length);
 const file=Buffer.concat([Buffer.from('PW18'),size,header,...payload]),dest=new URL('../../dist/assets/planque/'+name+'-rd.bin.gz',import.meta.url);
 writeFileSync(dest,gzipSync(file,{level:9}));console.log(name,'→',dest.pathname,'bytes',file.length,'tris',h.groups.reduce((n,g)=>n+g.ni/3,0));
}
