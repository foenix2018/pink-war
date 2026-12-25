// Murs, sols et meubles opaques d'un décor cuit, pour le calcul de visibilité : node visibilite-export.mjs <dossier> <sortie>
import {readFileSync,readdirSync,writeFileSync} from 'node:fs';import {gunzipSync} from 'node:zlib';
import {readZone} from '../../dist/m18-rendu.js';
const [,,dossier,sortie]=process.argv,D=new URL(`../../dist/assets/${dossier}/`,import.meta.url),P=[],I=[];let n=0;
for(const f of readdirSync(D).filter(f=>f.endsWith('.bin.gz')&&f!=='visible.bin.gz')){
 const b=gunzipSync(readFileSync(new URL(f,D))),h=readZone(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));
 // Ni vitres, ni feuillages, ni grilles, ni portes (elles s'ouvrent) : ce qui laisse voir au travers ne cache rien.
 for(const g of h.groups){if(g.t!=='plan'&&g.t!=='detail'||g.flaque||g.part||g.role==='eau'||g.role==='vitre')continue;P.push(g.arrays.position);I.push(Uint32Array.from(g.index,v=>v+n));n+=g.nv;}
}
const p=new Float32Array(n*3);let o=0;for(const a of P){p.set(a,o);o+=a.length;}const i=new Uint32Array(I.reduce((s,a)=>s+a.length,0));o=0;for(const a of I){i.set(a,o);o+=a.length;}
writeFileSync(sortie+'.pos',p);writeFileSync(sortie+'.idx',i);console.log(n,'sommets',i.length/3,'triangles');
