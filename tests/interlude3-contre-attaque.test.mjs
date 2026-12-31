// Interlude III, « ORDRE contre-attaque » : tourelle ADMT, vagues, abri, alerte du refuge et place dans l'histoire.
import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,statSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {bloqueMassif,chargerMontagne,massif} from '../dist/montagne-terrain.js?v=2';
import {degagerSommet,hauteurAssaut,libreAssaut} from '../dist/i3-terrain.js';
import * as VOIX from '../dist/i3-voix.js';
import {ADMT,creerADMT,borneVisee} from '../dist/i3-admt.js';
import {creerAssaut,VAGUES,DEFENSEURS,RENDUS,TREUIL,effectif,entrees,itineraire,passable} from '../dist/i3-assaut.js';
import {AFFUT,ABRI,DEPART,creerTraversee,dansAbri,degatsObus,exposition,presAffut} from '../dist/i3-plan.js';
import {lireI3,noterI3,NB_VAGUES} from '../dist/i3-save.js';
import {alerteActive,alerteURL,contreAttaqueFil,contreAttaqueLiens,contreAttaqueURL} from '../dist/i3-recit.js';
import {ECHELLE,ECHELLE_SOLIDE,etapeAlerte} from '../dist/planque-alerte.js';
await chargerMontagne(gunzipSync(readFileSync(new URL('../dist/assets/montagne/massif.bin.gz',import.meta.url))));
const lire=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');
const memoire=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v))};};
const hasard=g=>()=>(g=(g*16807)%2147483647)/2147483647;

test('ADMT : munitions STAHLNEST, chauffe limitée, verrou jusqu’au refroidissement complet',()=>{
 assert.equal(ADMT.munition,'STAHLNEST');assert.ok(ADMT.zooms.length>=3,'plusieurs grossissements');
 const m=creerADMT();let coups=0,t=0;while(m.etat==='prete'&&t<20){coups+=m.avancer(1/60,true);t+=1/60;}
 assert.equal(m.etat,'surchauffe');assert.ok(coups>=55&&coups<=70,'coups avant blocage : '+coups);
 assert.equal(m.avancer(.5,true),0,'aucun tir pendant la surchauffe');
 for(let i=0;i<60*ADMT.refroidissement;i++)m.avancer(1/60,true);
 assert.equal(m.etat,'prete');
 // Par rafales courtes, on ne bloque jamais.
 const r=creerADMT();for(let i=0;i<1200&&r.etat!=='recharge';i++)r.avancer(1/60,i%120<45);assert.equal(r.surchauffes,0);
});
test('ADMT : la tourelle tourne sur son affût, dans les limites de l’embrasure',()=>{
 const g=borneVisee(Math.PI+3,1),d=borneVisee(Math.PI-3,-3);
 assert.ok(Math.abs(g.yaw-Math.PI)<=ADMT.azimut+1e-9&&Math.abs(d.yaw-Math.PI)<=ADMT.azimut+1e-9);
 assert.equal(g.pitch,ADMT.site[1]);assert.equal(d.pitch,ADMT.site[0]);
});
test('Vagues : quatre assauts, tous entrés par le fond de la vallée, jamais apparus sous les yeux',()=>{
 assert.equal(VAGUES.length,NB_VAGUES);assert.ok(entrees().length>8&&entrees().every(e=>e.z>=175));
 assert.ok(effectif(3)>effectif(0));assert.ok(DEFENSEURS.length>=4,'équipes au sol');
 const a=creerAssaut({random:hasard(7)});a.lancer(0);
 const vus=new Set();for(let i=0;i<30*40&&a.phase==='combat';i++){a.avancer(1/30,{x:1.2,y:30.6,z:-14,expose:0});for(const e of a.ennemis)if(!vus.has(e.id)){vus.add(e.id);assert.ok(e.z>90,'entrée à z '+e.z);}}
 assert.ok(vus.size>5);
});
test('Sans la tourelle, les défenseurs ne suffisent pas ; à couvert, on ne risque rien',()=>{
 const a=creerAssaut({random:hasard(11)});let pv=100;
 for(let i=0;i<4&&a.phase!=='perdu'&&pv>0;i++){a.lancer(i);for(let k=0;k<30*200&&a.phase==='combat'&&pv>0;k++){a.avancer(1/30,{x:1.2,y:30.6,z:-14,expose:.45});for(const e of a.vider())if(e.type==='tir'&&e.cible==='joueur'&&e.touche)pv-=e.degats;}if(a.phase==='combat')break;}
 assert.ok(a.phase!=='gagne'&&(pv<=0||a.phase==='perdu'||a.phase==='combat'));
 const p={x:(ABRI.x0+ABRI.x1)/2,z:(ABRI.z0+ABRI.z1)/2};assert.ok(dansAbri(p));assert.equal(exposition(p),0);assert.equal(degatsObus({x:p.x,z:p.z,r:5,degats:80},p),0);
 assert.ok(exposition(AFFUT,true)>0&&presAffut(AFFUT));
});
test('Le poste : de l’échelle, on rejoint à pied la tourelle et l’abri',()=>{
 const t=creerTraversee(),pas=.35,vu=new Set(),file=[[DEPART.x,DEPART.z]],cle=(x,z)=>Math.round(x/pas)+','+Math.round(z/pas);let tourelle=false,abri=false;
 while(file.length){const [x,z]=file.pop(),k=cle(x,z);if(vu.has(k)||!t.canWalk(x,z,.35))continue;vu.add(k);tourelle||=presAffut({x,z});abri||=dansAbri({x,z});for(const [a,b] of [[pas,0],[-pas,0],[0,pas],[0,-pas]])file.push([x+a,z+b]);}
 assert.ok(tourelle&&abri);assert.ok(vu.size<5000,'le poste est fermé : on ne sort pas dans le vide');
});
test('Alerte rouge : demandée par l’histoire, éteinte une fois l’assaut repoussé',()=>{
 const s=memoire(),q=x=>new URLSearchParams(x),h={histoire:true,storage:s};
 assert.equal(alerteActive('ghju',{params:q('alerte=1')}),true);
 assert.equal(alerteActive('ghju',{params:q(''),completed:[16],...h}),true);
 assert.equal(alerteActive('ghju',{params:q(''),completed:[15],...h}),false);
 assert.equal(alerteActive('ghju',{params:q(''),completed:[16,17],...h}),false);
 assert.equal(alerteActive('ghju',{params:q(''),completed:[16],histoire:false,storage:s}),false);
 noterI3('ghju',{vague:2},s);assert.equal(lireI3('ghju',s).vague,2);assert.equal(lireI3('lylu',s).vague,0);
 noterI3('ghju',{vague:0,fini:true},s);assert.equal(alerteActive('ghju',{params:q(''),completed:[16],...h}),false);assert.equal(alerteActive('lylu',{params:q(''),completed:[16],...h}),true);
});
test('Alerte rouge : le repère mène de chaque étage à l’échelle par les vrais escaliers',()=>{
 for(const depart of [{x:23.55,z:22.45,elevation:-9.2},{x:-19.8,z:35.6,elevation:-9.2},{x:-18,z:33,elevation:-4.6},{x:0,z:4,elevation:0},{x:-18.5,z:4,elevation:0},{x:18.5,z:21,elevation:0},{x:0,z:14,elevation:0}]){
  const p={...depart};let n=0,e;for(;n<14;n++){e=etapeAlerte(p);if(e.but)break;assert.ok(Math.hypot(e.x-p.x,e.z-p.z)>.01||Math.abs(e.y-p.elevation)>.5,'repère immobile '+JSON.stringify([p,e]));Object.assign(p,{x:e.x,z:e.z,elevation:e.y});}
  assert.ok(e.but,'échelle non atteinte depuis '+JSON.stringify(depart));
 }
 const s=ECHELLE.station,d=Math.hypot(s.x-ECHELLE.x,s.z-ECHELLE.z);assert.ok(d<s.radius&&Math.abs(s.x-ECHELLE_SOLIDE.x)>ECHELLE_SOLIDE.hx+.3,'on monte depuis le pied de l’échelle, sans être dedans');
});
test('Histoire : chapitre 16 → alerte → sommet → chapitre 17, héros et réglages conservés',()=>{
 const base='https://test.invalid/';
 for(const h of ['ghju','lylu']){
  const r='?renderer=webgl&quality=balanced&replay=1',a=new URL(alerteURL(h,r),base),c=new URL(contreAttaqueURL(h,a.search),base),l=contreAttaqueLiens(h,c.search);
  assert.equal(a.pathname,'/planque.html');assert.equal(a.searchParams.get('alerte'),'1');assert.equal(c.pathname,'/interlude3.html');assert.match(l.suite,/niveau17\.html/);assert.match(l.planque,/planque\.html/);
  for(const u of [a,c,new URL(l.suite,base)])for(const [k,v] of [['character',h],['renderer','webgl'],['quality','balanced']])assert.equal(u.searchParams.get(k),v,u.href);
  assert.equal(c.searchParams.has('replay'),false);
  const fil=contreAttaqueFil(h);assert.ok(fil.length>=6&&fil[0].from==='mara');assert.ok(fil.every(m=>!/[{}]/.test(m.text)));assert.ok(fil.some(m=>m.text.includes(h==='ghju'?'LYLU':'GHJU')));
 }
 assert.match(lire('hideout-links.js'),/level===16\?alerteURL/);assert.match(lire('entry.js'),/onCounterattack/);assert.match(lire('planque.js'),/onCounterattack/);
});
test('Décor : tout ce que charge le sommet existe, téléphone compris',()=>{
 for(const f of ['rideau.bin.gz','rideau-lm.webp','rideau-env.webp','rideau-lm-m.pwt.gz','rideau-env-m.pwt.gz','sommet.bin.gz','sommet-lm.webp','sommet-env.webp','sommet-lm-m.pwt.gz','sommet-env-m.pwt.gz'])assert.ok(existsSync(new URL('../dist/assets/vallee/'+f,import.meta.url)),f);
 assert.ok(statSync(new URL('../dist/assets/vallee/sommet.bin.gz',import.meta.url)).size<2.5e6);
});

test('Hors alerte, l’accès au toit est condamné : ni le mode créateur ni la victoire ne le rouvrent',()=>{
 const src=readFileSync(new URL('../dist/planque.js',import.meta.url),'utf8');
 assert.match(src,/if\(!alerte\)\{condamnerEchelle\(T,scene\)/);
 assert.match(src,/async function monterAuPoste\(\)\{[\s\S]{0,400}?if\(!alerte\)\{message\('Accès au toit condamné/);
 assert.doesNotMatch(src,/creatorEnabled|lireI3/);
});

/** Joue une vague avec un tireur régulier ; rend les évènements. */
function jouerVague(a,i,{puissance=4,epargner=true}={}){
 const vus=[];a.lancer(i);
 for(let k=0;k<30*320&&a.phase==='combat';k++){
  a.avancer(1/30,{x:1.2,y:30.6,z:-14,expose:0});const c=a.ennemis.filter(e=>e.pv>0&&e.z<150&&(!e.rendu||!epargner)&&(!e.rend||!epargner)).sort((x,y)=>x.z-y.z)[0];if(c)a.blesser(c,puissance,'tourelle');
  vus.push(...a.vider());
 }
 return vus;
}
test('Décor réel : les assaillants descendent du col de la montagne, sans traverser arbre ni rocher',()=>{
 for(const e of entrees()){assert.ok(libreAssaut(e.x,e.z));assert.ok(Math.abs(hauteurAssaut(e.x,e.z)-hauteurAssaut(e.x+.5,e.z))<1.2);}
 const a=creerAssaut({random:hasard(3)});a.lancer(0);let vus=0;
 for(let k=0;k<30*50;k++){a.avancer(1/30,{x:1.2,y:30.6,z:-14,expose:0});for(const e of a.ennemis)if(!e.T.vole){vus++;assert.ok(e.z<50?libreAssaut(e.x,e.z):!bloqueMassif(e.x,e.z),'dans un obstacle '+[e.x,e.z]);assert.ok(Math.abs(e.y-hauteurAssaut(e.x,e.z))<.05);}a.vider();}
 assert.ok(vus>200);
});
test('Sommet : aucun sapin ni bloc du massif ne traverse la dalle',()=>{
 const m=massif();degagerSommet(m);for(let i=0;i<m.arbres.nb;i++)if(m.arbres.x[i]>-9.6&&m.arbres.x[i]<12&&m.arbres.z[i]>-23&&m.arbres.z[i]<-7.5)assert.ok(m.arbres.y[i]+m.arbres.h[i]<0);
 assert.match(lire('i3-play.js'),/chargerMontagne\(\);degagerSommet\(massif\(\)\);montagne=await creerDecorMontagne/);
});
test('Troisième vague : trois soldats se rendent ; les épargner ou non ne change que deux répliques',()=>{
 const a=creerAssaut({random:hasard(9)}),v=jouerVague(a,2);assert.equal(a.phase,'repit');
 assert.equal(v.filter(e=>e.type==='reddition').length,3);assert.equal(a.rendus.length,3);assert.ok(!v.some(e=>e.type==='rendu-tue'));
 for(let k=0;k<30*70;k++)a.avancer(1/30,{x:1.2,y:30.6,z:-14,expose:0});assert.ok(a.rendus.every(e=>e.assis),'assis contre les sacs');
 for(const p of RENDUS)assert.ok(passable(p.x,p.z));
 const b=creerAssaut({random:hasard(9)});b.lancer(2);let tue=null;for(let k=0;k<30*80&&!tue;k++){b.avancer(1/30,{x:1.2,y:30.6,z:-14,expose:0});const e=b.rendus[0];if(e)b.blesser(e,999,'tourelle');tue=b.vider().find(q=>q.type==='rendu-tue');}
 assert.equal(tue?.source,'tourelle');assert.notDeepEqual(VOIX.APRES_REDDITION(3),VOIX.APRES_REDDITION(0));
});
test('Le rideau : Roche le ferme toujours, vite ou lentement, et n’est jamais reprochée au joueur',()=>{
 for(const puissance of [3,14]){
  const a=creerAssaut({random:hasard(21)}),v=jouerVague(a,3,{puissance}).map(e=>e.type);
  if(a.phase==='perdu')continue; // vague perdue : on la reprend, rien n'est joué
  assert.deepEqual(v.filter(t=>/^rideau/.test(t)),['rideau-appel','rideau-tourne','rideau-moitie','rideau-ferme','rideau-obus']);
  assert.ok(v.indexOf('rideau-obus')<v.indexOf('victoire'));assert.equal(a.roche.absent,true);assert.equal(a.rideau.k,1);
  a.reprendre(3);assert.equal(a.roche.absent,false);assert.equal(a.rideau.k,0);assert.equal(a.roche.x,DEFENSEURS[0].x);
 }
 assert.ok(passable(TREUIL.x,TREUIL.z));const c=itineraire(DEFENSEURS[0],TREUIL);assert.deepEqual({x:c.at(-1).x,z:c.at(-1).z},{x:TREUIL.x,z:TREUIL.z});
 const tout=JSON.stringify([VOIX.RIDEAU,VOIX.APPEL,VOIX.TABLE.bastien,VOIX.TABLE.garder,VOIX.TABLE.laisser,VOIX.TABLE.mara(0),VOIX.TABLE.mara(3)]);
 assert.doesNotMatch(tout,/ta faute|à cause de toi|tu aurais dû|si tu avais/i);
});
test('Voix : l’appel finit sur un silence, Mara coupe le canal, Tony ne commande plus',()=>{
 assert.ok(VOIX.APPEL.at(-1)[0]===''&&VOIX.APPEL.at(-2)[1].includes('Roche'));
 for(const n of [0,3])assert.equal(VOIX.TABLE.mara(n).filter(l=>l[3]==='couper').length,1);
 const L=[...VOIX.RELEVE,...VOIX.REPIT.flat(),...VOIX.REDDITION,...VOIX.APPEL,...VOIX.TABLE.mara(3)];assert.ok(L.every(([q,t,d])=>typeof q==='string'&&t&&d>=1.5));assert.ok(!L.some(([q])=>/Tony/i.test(q)));
 for(const h of ['ghju','lylu'])for(const o of [{},{tasse:true,rendus:3}])assert.ok(contreAttaqueFil(h,o).every(m=>m.text&&!/[{}]/.test(m.text)));
});

test('Le sol suivi par les personnages est celui qui est affiché',async()=>{
 const {hauteurCoeur,libreCoeur,COEUR_SOLIDES}=await import('../dist/i3-coeur.js');
 for(const [x,z,y] of [[-3.07,2.83,.096],[-3,5.75,.105],[4.3,7.4,-.032],[-5,6.3,.019],[7.6,.7,-.008],[0,12,-.012],[5,20,-.041],[-3,30,.24]])assert.ok(Math.abs(hauteurCoeur(x,z)-y)<.05,[x,z,hauteurCoeur(x,z)].join(' '));
 assert.ok(COEUR_SOLIDES.length>200);assert.ok(libreCoeur(1.2,2)&&!libreCoeur(-9,-6));
 for(const d of DEFENSEURS)if(d.z>-7)assert.ok(Math.abs(hauteurAssaut(d.x,d.z)-hauteurCoeur(d.x,d.z))<1e-9);
});
test('Téléphone : la copie des normales n’est rendue qu’après l’envoi, jamais les positions ni les os',async()=>{
 const {rendreCopies}=await import('../dist/copies-gpu.js');const at=(n,k)=>({array:new Float32Array(n*k),usage:35044,version:0,count:n,onUpload(f){this.f=f;}});
 const g={attributes:{position:at(900,3),normal:at(900,3),skinIndex:at(900,4),color:{...at(900,3),version:2}}},o={geometry:g,traverse(f){f(o);}};
 assert.equal(rendreCopies([o]),900*12);assert.equal(g.attributes.normal.array.length,2700);g.attributes.normal.f();assert.equal(g.attributes.normal.array.length,0);assert.equal(g.attributes.normal.count,900);
 for(const k of ['position','skinIndex','color'])assert.equal(g.attributes[k].f,undefined);
});
