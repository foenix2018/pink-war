import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.core.min.js';
import {readZone} from '../dist/m18-rendu.js';
import {M01_ZONES,M01_PIECES,m01ZoneAt} from '../dist/m01-decor.js';
import {impactsRapides} from '../dist/m01-impacts.js';
import {canOccupy,archiveGround,terraceHeight,FIELD_SECTORS,OPENING,START} from '../dist/m01bis-world.js';
import {M01_SOLIDES} from '../dist/m01-solides.js';
import {findM01GuidePath,guidanceGoal} from '../dist/m01bis-guide.js';

const D=new URL('../dist/assets/m01/',import.meta.url),ouvert=Array(10).fill(true);
const noms=['ville',...M01_ZONES.map(z=>z.id)],zones=new Map();
for(const nom of noms){const b=gunzipSync(readFileSync(new URL(nom+'.bin.gz',D)));zones.set(nom,readZone(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)));}

test('chaque zone du chapitre 1 est lisible, bornée et livrée avec sa lumière et ses reflets',()=>{
 let total=0;
 for(const [nom,h] of zones){
  for(const f of ['-lm.webp','-lm-m.webp','-env.webp'])assert.ok(statSync(new URL(nom+f,D)).size>1000,nom+f);
  assert.ok(h.groups.length&&h.groups.length<=70,`${nom} : ${h.groups.length} appels de dessin`);
  for(const g of h.groups){
   const {position,normal,uv1,color}=g.arrays;assert.equal(position.length,g.nv*3);assert.equal(normal.length,g.nv*3);assert.equal(color.length,g.nv*3);
   assert.ok(g.index.every(i=>i<g.nv),nom+' : indices');assert.ok(position.every(Number.isFinite),nom+' : positions');
   if(g.t==='plan')assert.ok(uv1.every(v=>v>=0&&v<=1),nom+' : lightmap');
   total+=g.ni/3;
  }
 }
 assert.ok(total<1_500_000,`${total} triangles`);
});

test('les pièces mobiles des portes sont toutes livrées avec leur zone',()=>{
 for(const [nom,liste] of Object.entries(M01_PIECES))for(const [zone,piece] of liste)assert.ok(zones.get(zone).groups.some(g=>g.part===piece),`${nom} : ${zone}/${piece}`);
});

// Triangles fixes rangés par case d'un mètre, pour interroger le sol et le passage du joueur.
const cases=new Map();
for(const [nom,h] of zones)if(nom!=='ville')for(const g of h.groups){
 if(g.part||g.t==='verre'||g.t==='image'||g.t==='feuille')continue;const p=g.arrays.position,i=g.index;
 for(let t=0;t<i.length;t+=3){
  const v=[0,1,2].map(k=>[p[i[t+k]*3],p[i[t+k]*3+1],p[i[t+k]*3+2]]),lo=k=>Math.min(v[0][k],v[1][k],v[2][k]),hi=k=>Math.max(v[0][k],v[1][k],v[2][k]);
  if(lo(1)>5||hi(1)<-1)continue;
  for(let x=Math.floor(lo(0));x<=hi(0);x++)for(let z=Math.floor(lo(2));z<=hi(2);z++){if(x<-20||x>130||z<-108||z>28)continue;const c=x+','+z;if(!cases.has(c))cases.set(c,[]);cases.get(c).push(v);}
 }
}
function colonne(x,z){
 const out=[];for(const [a,b,c] of cases.get(Math.floor(x)+','+Math.floor(z))||[]){
  const d=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);if(Math.abs(d)<1e-9)continue;
  const u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/d,w=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/d;
  if(u>=-1e-4&&w>=-1e-4&&u+w<=1.0001)out.push(u*a[1]+w*b[1]+(1-u-w)*c[1]);
 }
 return out;
}
const sol=(x,z)=>x>106.2&&z>-86.22?archiveGround(z):x>85.08&&z<-75?terraceHeight(x):0;
const route=[];let ici={x:START.x,z:START.z};
for(let n=0;n<=25;n++){
 const goal=guidanceGoal(n);if(!goal)continue;const p=findM01GuidePath(ici,goal,(x,z)=>canOccupy(x,z,.29,...ouvert),{maxNodes:40000});
 assert.ok(p,`étape ${n} (${OPENING[n].id}) : aucun chemin depuis ${ici.x.toFixed(1)}, ${ici.z.toFixed(1)}`);
 for(const b of p){const m=Math.max(1,Math.ceil(Math.hypot(b.x-ici.x,b.z-ici.z)/.4));for(let k=0;k<=m;k++)route.push({n,x:ici.x+(b.x-ici.x)*k/m,z:ici.z+(b.z-ici.z)*k/m});ici=b;}
}

test('toute la mission se parcourt à pied, étape après étape, sur un sol modélisé',()=>{
 assert.ok(route.length>500,route.length+' points');
 const trous=route.filter(q=>!colonne(q.x,q.z).some(h=>Math.abs(h-sol(q.x,q.z))<.16));
 assert.deepEqual(trous.slice(0,6).map(q=>[q.n,+q.x.toFixed(2),+q.z.toFixed(2)]),[],trous.length+' points sans sol');
});
test('aucun décor ne barre le passage du joueur',()=>{
 const bloc=route.filter(q=>colonne(q.x,q.z).some(h=>h>sol(q.x,q.z)+.35&&h<sol(q.x,q.z)+1.75));
 assert.deepEqual(bloc.slice(0,6).map(q=>[q.n,+q.x.toFixed(2),+q.z.toFixed(2)]),[],bloc.length+' points obstrués');
});
test('chaque point du parcours appartient à une zone et les zones voisines se voient',()=>{
 const ids=M01_ZONES.map(z=>z.id);let avant=null;
 for(const q of route){const z=m01ZoneAt(q.x,q.z);assert.ok(ids.includes(z));if(avant&&avant!==z)assert.ok(M01_ZONES.find(v=>v.id===avant).voit.includes(z),`${avant} → ${z} vers ${q.x.toFixed(1)}, ${q.z.toFixed(1)}`);avant=z;}
});
test('les zones de combat gardent leurs entrées et leurs postes après l’ajout des collisions visibles',()=>{
 assert.ok(M01_SOLIDES.length>20);for(const [x,z,w,d,h] of M01_SOLIDES)assert.ok(w>0&&d>0&&h>.4&&Number.isFinite(x+z));
 for(const s of Object.values(FIELD_SECTORS))assert.ok(canOccupy(...s.start,.29,...ouvert),s.label);
});
test('un impact rapide tombe au même endroit que le lancer de rayon de three.js',()=>{
 let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;let touches=0;
 for(const g of zones.get('cour').groups){
  if(g.t==='feuille'||g.t==='image'||g.role==='eau')continue;
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(g.arrays.position,3));geo.setIndex(new T.BufferAttribute(g.index,1));
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide})),v=new T.Mesh(geo,m.material);v.name='x '+g.t;impactsRapides(T,v);
  for(let i=0;i<40;i++){
   const c=new T.Raycaster(new T.Vector3(-18+36*r(),.3+2*r(),-4+32*r()),new T.Vector3(r()-.5,(r()-.5)*.5,r()-.5).normalize(),0,60),a=c.intersectObject(m)[0],b=c.intersectObject(v)[0];
   assert.equal(!!a,!!b);if(a){touches++;assert.ok(Math.abs(a.distance-b.distance)<1e-3);}
  }
 }
 assert.ok(touches>10);
});
