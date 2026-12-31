// Sortie libre du hangar B : le T-01 et le Shaheen roulent ou volent jusqu'à la vallée et reviennent, dans un seul monde.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {creerPorte,creerTerrainSortie,limiterShaheen,PORTE,PLACE,dansHangar,gare,rentreAuRefuge,devantSortie,versHangar,versVallee} from '../dist/sortie-terrain.js';
import {creerConduite,braquageMax} from '../dist/t01-conduite.js';
import {creerShaheenArcade} from '../dist/shaheen-arcade.js?v=hud-compact-1-pied-1';
const tour=a=>Math.atan2(Math.sin(a),Math.cos(a));
function monterT01(){const sas=creerPorte('t01'),t=creerTerrainSortie('t01',sas),c=creerConduite({sol:t.solRoulant,adherence:t.adherence,bloque:t.bloque,transmission4x4:true,rouesTerrain:true});c.poser(PLACE.t01.x,PLACE.t01.z,PLACE.t01.yaw);return{sas,t,c,e:c.etat};}
/** Suit des points de passage avec le volant et les pédales du jeu. */
function suivre({sas,c,e},points,{vmax=4,recul=false,duree=90}={}){
 let k=0,choc=0,n=0;const dt=1/60;
 while(k<points.length&&n++<duree*60){
  const [x,z]=points[k],d=Math.hypot(x-e.x,z-e.z);if(d<1.4){k++;continue;}
  const vise=tour(Math.atan2(-(x-e.x),-(z-e.z))+(recul?Math.PI:0)-e.yaw),volant=Math.max(-1,Math.min(1,(recul?-1:1)*Math.atan2(2*3.11*Math.sin(vise),Math.max(1.2,Math.min(d,5)))/braquageMax(e.u))),v=Math.abs(e.u);
  sas.step(dt,e);const go=v<vmax?.7:0;
  choc=Math.max(choc,c.avancer(dt,{volant,gaz:recul?0:go,frein:recul?go:0,vmax:dansHangar(e.x,e.z)?6:undefined,serre:dansHangar(e.x,e.z)}));
 }
 return {arrive:k===points.length,choc,t:n/60};
}
test('la porte extérieure est dans la falaise : massif infranchissable autour, tablier plan devant, vallée au-delà',()=>{
 const {sas,t}=monterT01();assert.ok(PORTE.x>8&&PORTE.z<0);
 for(const x of [7.9,26.4])assert.ok(t.bloque(x,-.8),'massif '+x);
 for(const x of [9.2,17.2,25.2])for(const z of [1,3,6]){assert.ok(!t.bloque(x,z),x+','+z);assert.ok(Math.abs(t.solRoulant(x,z))<.03);}
 assert.ok(t.bloque(17.2,PORTE.z),'porte fermée');
 assert.ok(!t.bloque(17.2,-10)&&!t.bloque(17.2,-.5),'hall et seuil libres');
 let marche=0;for(let z=-4;z<12;z+=.1)marche=Math.max(marche,Math.abs(t.solRoulant(17.2,z)-t.solRoulant(17.2,z+.1)));assert.ok(marche<.06,'marche au seuil '+marche);
 assert.equal(sas.etat.open,0);
});
test('T-01 : du banc à la vallée puis retour, avec le volant et les pédales, sans commande de porte ni choc',()=>{
 const m=monterT01();
 const aller=suivre(m,[[31.9,-15],[26.5,-10],[18.6,-7],[17.2,2],[15,14],[4,20]]);assert.ok(aller.arrive,JSON.stringify({aller,x:m.e.x,z:m.e.z,sas:m.sas.snapshot()}));assert.ok(aller.choc<1.2,'choc '+aller.choc);
 for(let i=0;i<240;i++)m.sas.step(1/60,m.e);assert.equal(m.sas.etat.open,0,'la porte se referme derrière');
 const retour=suivre(m,[[0,19.5],[-3,15],[0,10],[7,9],[14,7.5],[17,2],[17.6,-4],[24,-9],[30,-13]]);assert.ok(retour.arrive,JSON.stringify({retour,x:m.e.x,z:m.e.z,sas:m.sas.snapshot()}));assert.ok(retour.choc<1.2,'choc '+retour.choc);assert.ok(dansHangar(m.e.x,m.e.z));
});
test('Shaheen : un appui pour embarquer, porte automatique, vol dans la vallée et retour à sa place',()=>{
 const sas=creerPorte('shaheen');let e=null;const t=creerTerrainSortie('shaheen',sas,()=>e?.y??0),c=creerShaheenArcade(t,PLACE.shaheen);e=c.e;const dt=1/60;
 const pas=(inp,s)=>{for(let i=0;i<s*60;i++){sas.step(dt,e,e.mode==='pied'?e.pied:null);const a={...e};c.avancer(dt,inp);limiterShaheen(a,e,t);}};
 assert.ok(c.action());pas({},14);assert.equal(e.mode,'pilote');
 pas({climb:1},4);assert.equal(e.phase,'vol');
 const aller=(x,z,y,s,yaw=0)=>{for(let i=0;i<s*60;i++){const dx=x-e.x,dz=z-e.z,co=Math.cos(e.yaw),si=Math.sin(e.yaw),lx=dx*co-dz*si,lz=-(dx*si+dz*co),v=q=>Math.max(-.8,Math.min(.8,q*.45));pas({x:v(lx),z:v(lz),climb:Math.max(-1,Math.min(1,(y-e.y)*1.5)),turn:v(tour(yaw-e.yaw)*3)},1/60);if(Math.hypot(dx,dz)<.5&&Math.abs(y-e.y)<.3)return true;}return false;};
 const ici=()=>JSON.stringify({x:e.x,z:e.z,y:e.y,m:e.message,...sas.snapshot()});
 assert.ok(aller(17.2,-28,.9,14),'recentrage '+ici());assert.ok(aller(17.2,-10,.9,16),'sas '+ici());assert.ok(aller(17.2,12,.95,16),'vallée '+ici());assert.ok(!dansHangar(e.x,e.z));
 assert.ok(aller(0,34,12,24),'vol libre '+ici());
 // Trop haut devant l'entrée : le béton arrête l'appareil, il n'est jamais aspiré sous le linteau.
 assert.ok(aller(17.2,10,6,14));const y=e.y;aller(17.2,-10,6,5);assert.ok(e.z>0&&e.y>y-.6,'arrêté par le massif '+ici());
 assert.ok(aller(17.2,10,1,12));assert.ok(aller(17.2,-10,.95,18),'retour sas '+ici());assert.ok(aller(17.2,-24,.95,18,Math.PI),'retour hangar '+ici());
 assert.ok(aller(PLACE.shaheen.x,PLACE.shaheen.z,.9,16,PLACE.shaheen.yaw),'place '+ici());pas({climb:-1},4);assert.equal(e.phase,'sol',ici());assert.ok(gare('shaheen',e),ici());
});
test('à pied : la porte s’ouvre devant la personne, se referme derrière elle, puis le refuge reprend la main',()=>{
 const sas=creerPorte('t01'),e={...PLACE.t01},l=versHangar({x:17.2,z:-4});assert.ok(devantSortie(l));assert.ok(!devantSortie({...l,z:l.z-3}));
 const marcher=(z,but,pas)=>{for(let i=0;i<60*25&&Math.abs(but-z)>.1;i++){sas.step(1/60,e,{x:17.2,z});if(!sas.bloque(17.2,z+pas*20))z+=pas;}return z;};
 let z=marcher(-4,6,1.6/60);assert.ok(z>5.8,'sortie à pied '+z);for(let i=0;i<200;i++)sas.step(1/60,e,{x:17.2,z:9});assert.equal(sas.etat.open,0);
 assert.ok(!rentreAuRefuge('t01',{x:17.2,z:9},e,sas));z=marcher(9,-8,-1.6/60);assert.ok(z<-7.8);for(let i=0;i<200;i++)sas.step(1/60,e,{x:17.2,z});assert.ok(rentreAuRefuge('t01',{x:17.2,z},e,sas));
 assert.ok(!rentreAuRefuge('t01',{x:e.x+2,z:e.z},e,sas),'à côté du 4×4, on peut encore y monter');
});
test('le 4×4 fait demi-tour dans le hall et ne passe pas sous le Shaheen garé',()=>{
 const m=monterT01();m.c.poser(34,-10,0);let tourne=0,y=m.e.yaw,choc=0;for(let i=0;i<60*14&&tourne<Math.PI*2;i++){m.sas.step(1/60,m.e);choc=Math.max(choc,m.c.avancer(1/60,{volant:1,gaz:m.e.u<2.2?.5:0,vmax:6,serre:true}));tourne+=Math.abs(tour(m.e.yaw-y));y=m.e.yaw;}
 assert.ok(tourne>=Math.PI*2&&choc<.5,JSON.stringify({tourne,choc,x:m.e.x,z:m.e.z}));
 m.c.poser(17.2,-14,0);for(let i=0;i<60*6;i++)m.c.avancer(1/60,{gaz:.6,vmax:4});assert.ok(m.e.z>-21.5,'arrêté par les rotors '+m.e.z);
});
test('caméra : rayons continus à travers la porte, arrêtés par le massif et par une porte fermée',()=>{
 const {sas,t}=monterT01();assert.ok(t.impactVolume({x:17.2,y:2,z:-5},{x:17.2,y:2,z:5})!==null,'porte fermée');sas.etat.open=1;assert.equal(t.impactVolume({x:17.2,y:2,z:-5},{x:17.2,y:2,z:5}),null);assert.ok(t.impactVolume({x:17.2,y:6.5,z:5},{x:17.2,y:6.5,z:-5})!==null,'linteau');
});

test('descendre d’un engin ne ramène jamais au refuge : seuls la porte passée ou l’éloignement le font',()=>{
 const ferme=()=>({etat:{open:0,requested:0},marche:null});
 for(const [kind,ecarts] of [['shaheen',[[0,8.55],[5.6,0],[-5.6,0],[0,-8.6]]],['t01',[[2.1,.2],[-2.1,.2],[2,1.7],[-2,1.7]]]])for(const e of [PLACE[kind],{x:17.2,z:-9,y:0,yaw:0},{x:4,z:30,y:0,yaw:0}])for(const [a,b] of ecarts){
  const p={x:e.x+a,z:e.z+b,elevation:e.y||0},porte=ferme();porte.marche={x:p.x,z:p.z,dehors:false};
  assert.equal(rentreAuRefuge(kind,p,{...e,y:e.y||0},porte),false,kind+' descendu en '+p.x+','+p.z);
 }
});
test('à pied hors d’un engin : le moteur, le HUD et les commandes communs du jeu',async()=>{
 const lire=async f=>(await import('node:fs/promises')).readFile(new URL('../dist/'+f,import.meta.url),'utf8');
 const [pied,armes,t01,sh,css]=await Promise.all(['sortie-pied.js','sortie-pied-armes.js','t01-essai-play.js','shaheen-essai-play.js','t01-essai.css'].map(lire));
 for(const m of ['game-logic.js','combat-hud.js','sortie-marche.js'])assert.ok(pied.includes(m),m);
 assert.match(armes,/import/);
 for(const s of [t01,sh]){assert.match(s,/descendre\(/);assert.match(s,/monter\(/);assert.ok(!/const pied=[^;]*pied\.image/.test(s));}
 assert.match(css,/\.t01:not\(\.a-pied\) \.fracture-session-actions/,'le bouton Pause du jeu reste visible à pied');
});
