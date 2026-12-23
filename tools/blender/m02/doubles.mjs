// Faces confondues (même plan à moins de 2 mm, même sens) entre deux zones vues ensemble, ou dans une même zone : elles scintillent.
// node doubles.mjs <dossier> <module> <liste> : ex. m02 m02-decor.js M02_ZONES
import {readFileSync,existsSync,writeFileSync} from 'node:fs';import {gunzipSync} from 'node:zlib';
const D=new URL('../../../dist/',import.meta.url).href,[,,dossier='m02',mod='m02-decor.js',nom='M02_ZONES',detail='']=process.argv;
const {readZone}=await import(D+'m18-rendu.js');const M=await import(D+mod);const Z=M[nom],ids=Array.isArray(Z)?Z.map(z=>z.id??z):Object.keys(Z);
const noms=ids,PAS=.15,paires=new Map();
const lus=noms.map(zone=>{const f=new URL(D).pathname+'assets/'+dossier+'/'+zone+'.bin.gz';if(!existsSync(f))return null;const b=gunzipSync(readFileSync(f));return readZone(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));});
for(const AXE of [0,1,2])for(const SENS of [1,-1]){const cases=new Map();
const voit=(a,b)=>{const q=Z.find?.(z=>z.id===a),r=Z.find?.(z=>z.id===b);return a===b||(q?.voit?.includes(b)||r?.voit?.includes(a))||!q?.voit&&!r?.voit;};
noms.forEach((zone,zi)=>{const h=lus[zi];if(!h)return;
 h.groups.forEach((g,gi)=>{if(['feuille','verre','lave'].includes(g.t)||g.part)return;const p=g.arrays.position,ix=g.index;
  for(let t=0;t<ix.length;t+=3){const a=ix[t]*3,b=ix[t+1]*3,c=ix[t+2]*3,u=[p[b]-p[a],p[b+1]-p[a+1],p[b+2]-p[a+2]],v=[p[c]-p[a],p[c+1]-p[a+1],p[c+2]-p[a+2]];
   let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const s=Math.hypot(...n);if(s<.004)continue;n=n.map(x=>x/s);
   const k=Math.abs(n[0])>Math.abs(n[1])?(Math.abs(n[0])>Math.abs(n[2])?0:2):(Math.abs(n[1])>Math.abs(n[2])?1:2);if(Math.abs(n[k])<.9995||k!==AXE||n[k]*SENS<0)continue;   // plans droits : sols, murs, plafonds
   const i=(k+1)%3,j=(k+2)%3,P=[[p[a+i],p[a+j]],[p[b+i],p[b+j]],[p[c+i],p[c+j]]],w=p[a+k],lo=[0,1].map(q=>Math.min(P[0][q],P[1][q],P[2][q])),hi=[0,1].map(q=>Math.max(P[0][q],P[1][q],P[2][q]));
   const det=(P[1][1]-P[2][1])*(P[0][0]-P[2][0])+(P[2][0]-P[1][0])*(P[0][1]-P[2][1]);if(Math.abs(det)<1e-9)continue;
   for(let x=Math.ceil(lo[0]/PAS);x*PAS<=hi[0];x++)for(let y=Math.ceil(lo[1]/PAS);y*PAS<=hi[1];y++){const X=x*PAS+.0131,Y=y*PAS+.0171,l=((P[1][1]-P[2][1])*(X-P[2][0])+(P[2][0]-P[1][0])*(Y-P[2][1]))/det,m=((P[2][1]-P[0][1])*(X-P[2][0])+(P[0][0]-P[2][0])*(Y-P[2][1]))/det;if(l<0||m<0||l+m>1)continue;
    const cle=(x+8192)*16384+y+8192;let e=cases.get(cle);if(!e)cases.set(cle,e=[]);e.push([w,zi,gi,g.role+(g.t==="plan"?"":":"+g.t)]);}
  }});});
for(const [cle,e] of cases){if(e.length<2)continue;e.sort((a,b)=>a[0]-b[0]);for(let i=1;i<e.length;i++){const a=e[i-1],b=e[i];if(b[0]-a[0]>.002||a[1]===b[1]&&a[2]===b[2]||!voit(noms[a[1]],noms[b[1]]))continue;
 const [q,r]=[noms[a[1]]+'/'+a[3],noms[b[1]]+'/'+b[3]].sort(),kk='xyz'[AXE]+(SENS>0?'+':'-')+' '+q+' × '+r+' @'+a[0].toFixed(2);const o=paires.get(kk)||{n:0,x:[1e9,-1e9],y:[1e9,-1e9],a:AXE};o.n++;const x=Math.floor(cle/16384)-8192,y=cle%16384-8192;o.x=[Math.min(o.x[0],x),Math.max(o.x[1],x)];o.y=[Math.min(o.y[0],y),Math.max(o.y[1],y)];paires.set(kk,o);}}}
const L=[...paires].sort((a,b)=>b[1].n-a[1].n);console.log(dossier,'paires',L.length,'surface',(L.reduce((s,q)=>s+q[1].n,0)*PAS*PAS).toFixed(1)+' m²');
for(const [k,o] of L.slice(0,+(detail||18)))console.log((o.n*PAS*PAS).toFixed(2).padStart(7)+' m²',k,'['+o.x.map(v=>(v*PAS).toFixed(1))+'] ['+o.y.map(v=>(v*PAS).toFixed(1))+']');
