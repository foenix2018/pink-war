import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {readZone} from '../dist/m18-rendu.js';
import {M02_ZONES,M02_PIECES,M02_OBJETS,m02ZoneAt} from '../dist/m02-decor.js';
import {M02_SOLIDES} from '../dist/m02-solides.js';
import {M02_DEFENSES} from '../dist/m02-defense-layout.js';
import {m02CombatSpace} from '../dist/m02-encounter-space.js';
import {START,canOccupy,move,near,VEILLE,CUISINE} from '../dist/m02bis-world.js';
import {findM02GuidePath,m02GuideGoal} from '../dist/m02bis-guide.js';

const D=new URL('../dist/assets/m02/',import.meta.url),ouvert=Array(11).fill(true);
const noms=['ville',...M02_ZONES.map(z=>z.id)],zones=new Map();
for(const nom of noms){const b=gunzipSync(readFileSync(new URL(nom+'.bin.gz',D)));zones.set(nom,readZone(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)));}

test('chaque secteur du chapitre 2 est lisible, borné et livré avec sa lumière et ses reflets, ordinateur et téléphone',()=>{
 let total=0;const poids=new Map(),compact=JSON.parse(readFileSync(new URL('textures-iphone.json',D),'utf8'));
 for(const [nom,h] of zones){
  for(const f of ['-lm.webp','-env.webp'])assert.ok(statSync(new URL(nom+f,D)).size>1000,nom+f);
  for(const f of ['-lm-m.pwt.gz','-env-m.pwt.gz'])assert.ok(statSync(new URL(nom+f,D)).size>1000,nom+f);
  poids.set(nom,h.groups.reduce((n,g)=>n+g.ni/3,0));
  assert.ok(h.groups.length&&h.groups.length<=75,`${nom} : ${h.groups.length} appels de dessin`);
  for(const g of h.groups){
   const {position,normal,uv1,color}=g.arrays;assert.equal(position.length,g.nv*3);assert.equal(normal.length,g.nv*3);assert.equal(color.length,g.nv*3);
   assert.ok(g.index.every(i=>i<g.nv),nom+' : indices');assert.ok(position.every(Number.isFinite),nom+' : positions');
   if(g.t==='plan')assert.ok(uv1.every(v=>v>=0&&v<=1),nom+' : lightmap');
   total+=g.ni/3;
  }
 }
 assert.ok(Object.keys(compact).length>20);assert.ok(total<1_100_000,`${total} triangles`);
 for(const q of M02_ZONES)assert.ok(q.voit.reduce((n,v)=>n+poids.get(v),0)<800_000,`${q.id} : trop de triangles visibles ensemble`);
});
test('les portes mobiles et les objets du scénario sont tous livrés avec leur secteur',()=>{
 for(const [nom,liste] of Object.entries(M02_PIECES))for(const [zone,piece] of liste)assert.ok(zones.get(zone).groups.some(g=>g.part===piece),`${nom} : ${zone}/${piece}`);
 for(const [nom,[zone,piece]] of Object.entries(M02_OBJETS))assert.ok(zones.get(zone).groups.some(g=>g.part===piece),`${nom} : ${zone}/${piece}`);
});

// Triangles fixes rangés par case d'un mètre, pour interroger le sol et le passage du joueur.
const cases=new Map();
for(const [nom,h] of zones)if(nom!=='ville')for(const g of h.groups){
 if(g.part||g.t==='verre'||g.t==='image'||g.t==='feuille')continue;const p=g.arrays.position,i=g.index;
 for(let t=0;t<i.length;t+=3){
  const v=[0,1,2].map(k=>[p[i[t+k]*3],p[i[t+k]*3+1],p[i[t+k]*3+2]]),lo=k=>Math.min(v[0][k],v[1][k],v[2][k]),hi=k=>Math.max(v[0][k],v[1][k],v[2][k]);
  if(lo(1)>14.2||hi(1)<-1)continue;
  for(let x=Math.floor(lo(0));x<=hi(0);x++)for(let z=Math.floor(lo(2));z<=hi(2);z++){if(x<-42||x>48||z<-98||z>100)continue;const c=x+','+z;if(!cases.has(c))cases.set(c,[]);cases.get(c).push(v);}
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
// Le joueur suit le guide du monte-charge au convoi, montée et descente des passerelles comprises.
const route=[],p={x:START.x,z:START.z,y:0,yaw:0},etat={flags:ouvert,patrolCleared:true,yaw:0};
for(const n of [0,1,2,3,4,5,6,8,9,10,11,12,12,13,13,14,15,16,17,18,18,19,19]){
 const goal=m02GuideGoal(n,p,etat);if(!goal)continue;
 const chemin=findM02GuidePath(p,goal,ouvert);assert.ok(chemin,`étape ${n} : aucun chemin depuis ${p.x.toFixed(1)}, ${p.z.toFixed(1)}`);
 for(const b of chemin){const dx=b.x-p.x,dz=b.z-p.z,m=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.3));for(let k=0;k<m;k++){move(p,dx/m,dz/m,...ouvert);route.push({n,x:p.x,z:p.z,y:p.y});}}
 assert.ok(Math.hypot(p.x-goal.x,p.z-goal.z)<goal.r+.3,`étape ${n} : ${goal.label} non atteint`);
}
test('toute la mission se parcourt à pied, étape après étape, sur un sol modélisé',()=>{
 assert.ok(route.length>900&&route.some(q=>q.y>11.9),route.length+' points');
 const trous=route.filter(q=>!colonne(q.x,q.z).some(h=>Math.abs(h-q.y)<.24));
 assert.deepEqual(trous.slice(0,6).map(q=>[q.n,+q.x.toFixed(2),+q.y.toFixed(2),+q.z.toFixed(2)]),[],trous.length+' points sans sol');
});
test('aucun décor ne barre le passage du joueur',()=>{
 const bloc=route.filter(q=>colonne(q.x,q.z).some(h=>h>q.y+.42&&h<q.y+1.72));
 assert.deepEqual(bloc.slice(0,6).map(q=>[q.n,+q.x.toFixed(2),+q.y.toFixed(2),+q.z.toFixed(2)]),[],bloc.length+' points obstrués');
});
test('chaque point du parcours appartient à un secteur et les secteurs voisins se voient',()=>{
 let avant=null;for(const q of route){const z=m02ZoneAt(q.x,q.z);assert.ok(zones.has(z));if(avant&&avant!==z)assert.ok(M02_ZONES.find(v=>v.id===avant).voit.includes(z),`${avant} → ${z} vers ${q.x.toFixed(1)}, ${q.z.toFixed(1)}`);avant=z;}
});
test('les collisions suivent les objets visibles et laissent libres les postes, la cuisine et le poste de veille',()=>{
 assert.ok(M02_SOLIDES.length>40);for(const [x,z,w,d,h] of M02_SOLIDES)assert.ok(w>0&&d>0&&h>.3&&Number.isFinite(x+z));
 const libre=(x,z)=>canOccupy(x,z,true,.27,...ouvert);
 for(const o of [VEILLE,CUISINE]){let ok=false;for(let a=0;a<6.3&&!ok;a+=.3)for(const r of [.3,.6,.9])if(libre(o.x+Math.cos(a)*r,o.z+Math.sin(a)*r)){ok=true;break;}assert.ok(ok,JSON.stringify(o));}
 for(const net of M02_DEFENSES)for(const u of net.units)assert.ok([[0,0],[.35,0],[-.35,0],[0,.35],[0,-.35]].every(([a,b])=>libre(u.x+a,u.z+b)),`${net.id} ${u.name} : poste encombré`);
 assert.ok(near({x:VEILLE.x,z:VEILLE.z},VEILLE));
});
test('un combat traverse les portes ouvertes : aucun mur invisible entre la rue, le parvis et la tour',()=>{
 const espace=m02CombatSpace({grille:true,barrage:true,sas:true,tour:true,coffre:true,quai:true});
 const coupe=(x0,z0,x1,z1,y)=>espace.find(o=>{if((o.y??0)>y||(o.y??0)+(o.height??2)<y)return false;for(let i=0;i<=200;i++){const x=x0+(x1-x0)*i/200,z=z0+(z1-z0)*i/200;if(Math.abs(x-o.x)<o.hx&&Math.abs(z-o.z)<o.hz)return true;}return false;});
 assert.equal(coupe(0,84,0,74,1.4),undefined,'grille du marché ouverte');
 assert.equal(coupe(-5,-56,-5,-72,1.4),undefined,'sas du Transit ouvert');
 assert.equal(coupe(0,-78,0,-84.5,1.4),undefined,'porte de la tour ouverte');
 assert.equal(coupe(-12.5,-88,-16,-88,1.4),undefined,'porte du coffre ouverte');
 assert.equal(coupe(12.5,-88,16,-88,1.4),undefined,'porte du quai ouverte');
});
