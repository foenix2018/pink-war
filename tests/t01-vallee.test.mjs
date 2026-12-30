import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/t01-vallee-terrain.js?v=2';
import {CIBLES,PLOTS,impact} from '../dist/t01-vallee-plan.js?v=2';
import {praticable as ancien} from '../dist/vallee-solides.js';
import {creerConduite,braquageMax} from '../dist/t01-conduite.js';
import {essaiURL} from '../dist/aegis-t01.js';
import * as D from '../dist/t01-vallee-data.js?v=2';
const turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
const proof=JSON.parse(readFileSync(new URL('./fixtures/t01-vallee-proof.json',import.meta.url)));
const paths=JSON.parse(readFileSync(new URL('./fixtures/t01-vallee-trajectoires.json',import.meta.url)));
const {DEPART}=T;
const motor=()=>creerConduite({sol:T.solRoulant,adherence:T.adherence,bloque:T.bloque});
test('T01 vallée libre • emprise naturelle élargie, relief collines O/E, aucun compteur, pas de rail ni trajet imposé',()=>{
 let area=0,old=0;const {x0,z0,w,h,step}=D.GRID;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){let x=x0+(i+.5)*step,z=z0+(j+.5)*step;if(!T.bloque(x,z))area+=step*step;if(ancien(x,z))old+=step*step;}
 assert.ok(area>3354&&area>1.5*old,{area,old});assert.ok(proof.western_accessible_m2>200&&proof.eastern_accessible_m2>70,proof);assert.ok(proof.connected_full_vehicle_clearance_m2>1100,proof);
 assert.equal(D.ROUTE,undefined);assert.equal(D.SECTORS,undefined);assert.equal(T.creerParcours,undefined);assert.equal(PLOTS.length,0);assert.equal(CIBLES.length,8);
 assert.equal(motor().contact(DEPART.x,DEPART.z,DEPART.yaw),null);
 for(const [x,z] of [[-48.01,8],[48.01,8],[0,-5.01],[0,68.01],[35,-3],[0,65.8]])assert.ok(T.bloque(x,z),`${x},${z}`);
 console.info({area,old,proofArea:proof.terrain_accessible_m2,vehicleConnected:proof.connected_full_vehicle_clearance_m2,west:proof.western_accessible_m2,east:proof.eastern_accessible_m2});
});
function drive(name,P,look=1.95,speed=8){
 const v=motor(),e=v.etat;v.poser(DEPART.x,DEPART.z,DEPART.yaw);let chocMax=0,maxDev=0,maxY=-100,minX=99,maxX=-99,minZ=99,maxZ=-99;let elapsed=0;
 function run(points,reverse=false){let k=0,t=0,stuck=0;const N=points.length;
  while(k<N-1&&t<210){let bd=Infinity,jbest=k;for(let j=k;j<Math.min(k+14,N);j++){const a=points[j],d=Math.hypot(a[0]-e.x,a[1]-e.z);if(d<bd){bd=d;jbest=j;}}if(jbest>k){k=jbest;stuck=0;}else stuck++;
   const a=points[Math.min(N-1,k+Math.round(look/.25))],dist=Math.hypot(a[0]-e.x,a[1]-e.z),yaw=turn(Math.atan2(-(a[0]-e.x),-(a[1]-e.z))+(reverse?Math.PI:0)-e.yaw);
   const steer=(reverse?-1:1)*Math.atan2(2*3.11*Math.sin(yaw),Math.max(.7,dist))/braquageMax(e.u),slow=Math.max(4,speed*(1-Math.min(.6,Math.abs(yaw)*.65)));
   const cmd=reverse?{volant:Math.max(-1,Math.min(1,steer)),frein:v.kmh<slow?.86:0,gaz:v.kmh>slow+2?.4:0}:{volant:Math.max(-1,Math.min(1,steer)),gaz:v.kmh<slow?.86:0,frein:v.kmh>slow+2?.4:0};
   chocMax=Math.max(chocMax,v.avancer(1/60,cmd));maxDev=Math.max(maxDev,bd);maxY=Math.max(maxY,e.y);minX=Math.min(minX,e.x);maxX=Math.max(maxX,e.x);minZ=Math.min(minZ,e.z);maxZ=Math.max(maxZ,e.z);assert.equal(T.bloque(e.x,e.z),false,`${name} centre bloqué`);if(stuck>1000)break;t+=1/60;
  }elapsed+=t;return {k,N,t,goalError:Math.hypot(e.x-points.at(-1)[0],e.z-points.at(-1)[1])};
 }
 const aller=run(P);for(let n=0;n<150&&Math.abs(e.u)>.15;n++)v.avancer(1/60,{main:true,frein:1});
 const retour=aller.k===aller.N-1?run([...P].reverse(),true):null;
 return {name,aller,retour,elapsed,chocMax,maxDev,maxY,minX,maxX,minZ,maxZ,retourDistance:Math.hypot(e.x-DEPART.x,e.z-DEPART.z)};
}
test('T01 vallée libre • trois destinations indépendantes et retour sans téléportation, vraies commandes du moteur',()=>{
 const results=Object.entries(paths).map(([name,p])=>drive(name,p));console.info(results);const pass=results.filter(r=>r.aller.k===r.aller.N-1&&r.retour?.k===r.retour.N-1&&r.retourDistance<2.2&&r.chocMax<3.0);assert.ok(pass.length>=3,JSON.stringify(results));assert.ok(pass.some(r=>r.minX< -19&&r.maxY>1.8)&&pass.some(r=>r.maxX>19&&r.maxY>1.9)&&pass.some(r=>r.maxZ>43));
});
test('T01 vallée libre • rochers bas supportent roues, cibles accessibles et vrais obstacles haut / anti-vide',()=>{
 let low=0;for(const o of proof.obstacles_low_measured){const d=T.solRoulant(o.x,o.z)-T.solTerrain(o.x,o.z);if(!T.bloque(o.x,o.z)&&d>.07&&d<=.58)low++;}console.info('Rochers bas réellement franchissables',low);assert.ok(low>=8);
 const v=motor();for(const [x,z] of [[0,65.8],[35,-3],[47,40],[-47,40]]){assert.ok(T.bloque(x,z));assert.ok(v.contact(x,z,0));}
 // Les huit cibles avaient un sol libre, ajoutent seulement leur volume visible, sans zone arbitraire.
 for(const t of CIBLES){assert.ok(T.bloque(t.x,t.z));assert.ok(Number.isFinite(T.solTerrain(t.x,t.z)));}
 // Vérification collision anti-vide en conduite, sur la pente : tentative vers un gros obstacle/la limite, pas de traversée.
 const a=[...(paths.ouest_A||Object.values(paths)[0])];const start=a[Math.floor(a.length*.46)];v.poser(start[0],start[1],0);for(let i=0;i<1200;i++){v.avancer(1/60,{gaz:1,vmax:7});assert.equal(T.bloque(v.etat.x,v.etat.z),false);}
});
test('T01 vallée libre • géométrie Blender compacte, aucune ancienne piste, compatibilité île, HUD',()=>{
 const b=gunzipSync(readFileSync(new URL('../dist/assets/vallee/t01-vallee-libre.glb.gz',import.meta.url))),j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString());const tri=j.meshes.flatMap(m=>m.primitives).reduce((a,p)=>a+j.accessors[p.indices].count/3,0);assert.ok(tri>45000&&tri<60000,tri);assert.equal(j.meshes.length,2);assert.ok(j.meshes.every(m=>m.primitives.every(p=>p.attributes.COLOR_0!==undefined)));assert.ok(!j.meshes.some(m=>/piste|talus|repère|jalon|secteur/i.test(m.name)));
 const src=readFileSync(new URL('../dist/t01-essai-play.js',import.meta.url),'utf8');for(const term of ['parcours.etiquette','creerParcours','SECTORS','t01-vallee-parcours','secteur:','tours:'])assert.ok(!src.includes(term),term);assert.match(src,/Exploration libre/);assert.match(src,/rendu.zone\('vallee'\)/);assert.match(src,/rendu.zone\('antre'\)/);assert.match(src,/monterHudT01/);assert.match(src,/consommerRegardTir/);assert.match(src,/sons\.canon/);
 assert.equal(new URL(essaiURL({characterId:'ghju'}),'https://x/').searchParams.get('terrain'),null);assert.equal(new URL(essaiURL({characterId:'ghju',terrain:'ile'}),'https://x/').searchParams.get('terrain'),'ile');
});
test('T01 vallée libre • variante de décor isolée, pas de changement dans les fichiers de campagne',()=>{
 const p=f=>{const b=gunzipSync(readFileSync(new URL('../dist/assets/vallee/'+f,import.meta.url))),n=b.readUInt32LE(4);return {h:JSON.parse(b.subarray(8,8+n).toString()),d:b.subarray(8+n)}};const a=p('vallee.bin.gz'),b=p('t01-vallee-libre-base.bin.gz');assert.deepEqual(a.h.lo,b.h.lo);assert.deepEqual(a.h.ext,b.h.ext);assert.equal(a.h.groups.length,b.h.groups.length);const n=b.h.groups.reduce((x,g)=>x+g.ni/3,0);assert.ok(n<230000,n);const unchanged=[0,1,8,10,14,28,35,36];const size={p:6,n:3,a:1,c:3,c2:3,u:8,l:4,i:4};for(let k of unchanged){const s=a.h.groups[k],t=b.h.groups[k];assert.equal(s.nv,t.nv);assert.equal(s.ni,t.ni);for(const [attr,n] of Object.entries(size))if(s[attr]!==undefined){const len=n*(attr==='i'?s.ni:s.nv);assert.ok(a.d.subarray(s[attr],s[attr]+len).equals(b.d.subarray(t[attr],t[attr]+len)),`${k} ${attr}`);}}
 const loader=readFileSync(new URL('../dist/m18-rendu.js',import.meta.url),'utf8'),jeu=readFileSync(new URL('../dist/t01-essai-play.js',import.meta.url),'utf8');assert.match(loader,/geometryFiles=null/);assert.match(jeu,/geometryFiles:vallee\?\{vallee:'t01-vallee-libre-base\.bin\.gz'\}:null/);
});
