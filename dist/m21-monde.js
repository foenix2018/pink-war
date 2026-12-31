// Interlude I : relief du désert et collisions, relevés sur le décor Blender (m21-decor.js).
import {M21_SOLIDES,M21_DESERT,M21_SABLE} from './m21-solides.js';
import {m21UpperCaveFloor} from './m21-upper-cave.js?v=sortie-1';
import {m03Tirs} from './m03-nuit-world.js';
export const SABLES_START=Object.freeze({x:-145,z:155}),SABLES_SHAFT=Object.freeze({x:22,z:155-Math.sqrt(250**2-167**2)});
const lire=async url=>{const r=await fetch(url);if(!r.ok)throw Error('Relief du désert absent');const b=new Uint8Array(await r.arrayBuffer());
 return b[0]===0x1f?new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b.buffer;};
// Grille de deux mètres, plus une grille de 25 cm autour du puits : mêmes sommets et mêmes diagonales que la nappe affichée.
export function decoderRelief(tampon){
 const d=new DataView(tampon);if(d.getUint32(0,false)!==0x50575231)throw Error('Relief illisible');
 const n=d.getUint16(4,true),f=d.getUint16(6,true),lo=d.getFloat32(8,true),k=(d.getFloat32(12,true)-lo)/65535,H=new Float32Array(n*n),F=new Float32Array(f*f);
 for(let i=0;i<n*n;i++)H[i]=lo+k*d.getUint16(16+i*2,true);for(let i=0;i<f*f;i++)F[i]=lo+k*d.getUint16(16+(n*n+i)*2,true);
 const dans=(A,m,u,v,pair)=>{
  const i=Math.max(0,Math.min(m-2,Math.floor(u))),j=Math.max(0,Math.min(m-2,Math.floor(v))),s=Math.max(0,Math.min(1,u-i)),t=Math.max(0,Math.min(1,v-j));
  const a=A[i*m+j],b=A[(i+1)*m+j],c=A[(i+1)*m+j+1],e=A[i*m+j+1];
  if(!pair||(i+j)%2===0)return s>=t?a+(b-a)*s+(c-b)*t:a+(e-a)*t+(c-e)*s;
  return s+t<=1?a+(b-a)*s+(e-a)*t:c+(e-c)*(1-s)+(b-c)*(1-t);
 };
 const demi=(n-1)/2,bord=(f-1)/8;
 return (x,z)=>{const u=x-SABLES_SHAFT.x,v=z-SABLES_SHAFT.z;
  return Math.hypot(u,v)<7.4?dans(F,f,(u+bord)*4,(v+bord)*4,false):dans(H,n,x/2+demi,z/2+demi,true);};
}
export const chargerRelief=async()=>decoderRelief(await lire(new URL('./assets/m21/relief.bin.gz',import.meta.url)));
export const desertSolides=()=>M21_DESERT.map(([x,z,hx,hz,y,haut],i)=>({x,z,hx,hz,y,height:haut-y,surface:hx<.2?'wood':'stone',kind:'desert-'+i}));
const releves=()=>M21_SOLIDES.map(([x,z,w,d,height,y,surface,parts],i)=>({x,z,hx:w/2,hz:d/2,y,height,surface,kind:'decor-'+i,noMantle:height>2.2,...(parts?m03Tirs(x,z,w,d,height,y,surface,parts):{})}));
const salle=b=>{const y=b.baseY??b.y??0;return y<5&&(Math.abs(b.x)>14.45||b.z>61.45);};
// Mine, salles et grotte : boîtes relevées sur les objets visibles. Le hall, ses passerelles et le colimaçon gardent celles de m21-hub.js.
export function dessousSolides({sas,hall,grotte}){
 return [...releves(),...sas.filter(b=>b.z>31.06),...hall.filter(b=>!salle(b)),...grotte.filter(b=>/voute|finale/.test(b.kind||''))];
}
export const surSable=(x,z,y)=>{const f=m21UpperCaveFloor(x,z);if(f==null||Math.abs(y-f)>.5)return false;const k=Math.floor(z*4)/4;return M21_SABLE.some(([q,a,b])=>q===k&&x>=a-.15&&x<=b+.15);};
