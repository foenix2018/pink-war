// Interlude III, « ORDRE contre-attaque » : tourelle ADMT, vagues, abri, alerte du refuge et place dans l'histoire.
import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,statSync} from 'node:fs';
import {ADMT,creerADMT,borneVisee} from '../dist/i3-admt.js';
import {creerAssaut,VAGUES,DEFENSEURS,effectif,entrees} from '../dist/i3-assaut.js';
import {AFFUT,ABRI,DEPART,creerTraversee,dansAbri,degatsObus,exposition,presAffut} from '../dist/i3-plan.js';
import {lireI3,noterI3,NB_VAGUES} from '../dist/i3-save.js';
import {alerteActive,alerteURL,contreAttaqueFil,contreAttaqueLiens,contreAttaqueURL} from '../dist/i3-recit.js';
import {ECHELLE,ECHELLE_SOLIDE,etapeAlerte} from '../dist/planque-alerte.js';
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
 assert.equal(VAGUES.length,NB_VAGUES);assert.ok(entrees().length>8&&entrees().every(e=>e.z>=95));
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
 for(const f of ['sommet.bin.gz','sommet-lm.webp','sommet-env.webp','sommet-lm-m.pwt.gz','sommet-env-m.pwt.gz'])assert.ok(existsSync(new URL('../dist/assets/vallee/'+f,import.meta.url)),f);
 assert.ok(statSync(new URL('../dist/assets/vallee/sommet.bin.gz',import.meta.url)).size<2.5e6);
});

test('Hors alerte, l’accès au toit est condamné : ni le mode créateur ni la victoire ne le rouvrent',()=>{
 const src=readFileSync(new URL('../dist/planque.js',import.meta.url),'utf8');
 assert.match(src,/if\(!alerte\)\{condamnerEchelle\(T,scene\)/);
 assert.match(src,/async function monterAuPoste\(\)\{[\s\S]{0,400}?if\(!alerte\)\{message\('Accès au toit condamné/);
 assert.doesNotMatch(src,/creatorEnabled|lireI3/);
});
