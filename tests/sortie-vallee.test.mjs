// Sortie libre du hangar B : le T-01 et le Shaheen roulent ou volent jusqu'à la vallée et reviennent, dans un seul monde.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {creerSas,creerTerrainSortie,limiterShaheen,PORTE,PORTES,PLACE,dansHangar,gare,rentreAuRefuge,versHangar,versVallee} from '../dist/sortie-terrain.js';
import {creerConduite,braquageMax} from '../dist/t01-conduite.js';
import {creerShaheenArcade} from '../dist/shaheen-arcade.js?v=3-porte';
const tour=a=>Math.atan2(Math.sin(a),Math.cos(a));
const surveiller=(sas,x,z)=>assert.ok(sas.etat.interieure.open<=.001||sas.etat.exterieure.open<=.001,'les deux portes ouvertes en '+x.toFixed(1)+','+z.toFixed(1));
function monterT01(){const sas=creerSas('t01'),t=creerTerrainSortie('t01',sas),c=creerConduite({sol:t.solRoulant,adherence:t.adherence,bloque:t.bloque,transmission4x4:true,rouesTerrain:true});c.poser(PLACE.t01.x,PLACE.t01.z,PLACE.t01.yaw);return{sas,t,c,e:c.etat};}
/** Suit des points de passage avec le volant et les pédales du jeu. */
function suivre({sas,c,e},points,{vmax=4,recul=false,duree=90}={}){
 let k=0,choc=0,n=0;const dt=1/60;
 while(k<points.length&&n++<duree*60){
  const [x,z]=points[k],d=Math.hypot(x-e.x,z-e.z);if(d<1.4){k++;continue;}
  const vise=tour(Math.atan2(-(x-e.x),-(z-e.z))+(recul?Math.PI:0)-e.yaw),volant=Math.max(-1,Math.min(1,(recul?-1:1)*Math.atan2(2*3.11*Math.sin(vise),Math.max(1.2,Math.min(d,5)))/braquageMax(e.u))),v=Math.abs(e.u);
  sas.step(dt,e);surveiller(sas,e.x,e.z);const bloquee=sas.snapshot().voulue&&sas.etat[sas.snapshot().voulue].open<.999&&Math.abs(PORTES[sas.snapshot().voulue]-e.z)<5.5,go=v<vmax&&!bloquee?.7:0;
  choc=Math.max(choc,c.avancer(dt,{volant,gaz:recul?0:go,frein:recul?go:0,main:!!bloquee,vmax:dansHangar(e.x,e.z)?4.2:undefined}));
 }
 return {arrive:k===points.length,choc,t:n/60};
}
test('la porte extérieure est dans la falaise : massif infranchissable autour, tablier plan devant, vallée au-delà',()=>{
 const {sas,t}=monterT01();assert.ok(PORTE.x>8&&PORTE.z<0);
 for(const x of [7.9,26.4])assert.ok(t.bloque(x,-.8),'massif '+x);
 for(const x of [9.2,17.2,25.2])for(const z of [1,3,6]){assert.ok(!t.bloque(x,z),x+','+z);assert.ok(Math.abs(t.solRoulant(x,z))<.03);}
 assert.ok(t.bloque(17.2,PORTE.z)&&t.bloque(17.2,PORTES.interieure),'portes fermées');
 assert.ok(!t.bloque(17.2,-10)&&!t.bloque(17.2,-.5),'sas et seuil libres');
 let marche=0;for(let z=-4;z<12;z+=.1)marche=Math.max(marche,Math.abs(t.solRoulant(17.2,z)-t.solRoulant(17.2,z+.1)));assert.ok(marche<.06,'marche au seuil '+marche);
 assert.equal(sas.snapshot().voulue,null);
});
test('T-01 : du banc à la vallée puis retour, avec le volant et les pédales, sans commande de porte ni choc',()=>{
 const m=monterT01();
 const aller=suivre(m,[[27.4,-24.5],[22.6,-23.2],[19.6,-18],[17.6,-12],[17.2,2],[15,14],[4,20]]);assert.ok(aller.arrive,JSON.stringify({aller,x:m.e.x,z:m.e.z,sas:m.sas.snapshot()}));assert.ok(aller.choc<1.2,'choc '+aller.choc);
 for(let i=0;i<240;i++)m.sas.step(1/60,m.e);assert.equal(m.sas.etat.exterieure.open,0,'la porte se referme derrière');
 const retour=suivre(m,[[0,19.5],[-3,15],[0,10],[7,9],[14,7.5],[17,2],[17.2,-10],[17.2,-22]]);assert.ok(retour.arrive,JSON.stringify({retour,x:m.e.x,z:m.e.z,sas:m.sas.snapshot()}));assert.ok(retour.choc<1.2,'choc '+retour.choc);assert.ok(dansHangar(m.e.x,m.e.z));
});
test('Shaheen : embarquement, demi-tour au-dessus du berceau, double sas, vol dans la vallée et retour',()=>{
 const sas=creerSas('shaheen');let e=null;const t=creerTerrainSortie('shaheen',sas,()=>e?.y??0),c=creerShaheenArcade(t,PLACE.shaheen);e=c.e;const dt=1/60;
 const pas=(inp,s)=>{for(let i=0;i<s*60;i++){sas.step(dt,e,e.mode==='pied'?e.pied:null);surveiller(sas,e.x,e.z);const a={...e};c.avancer(dt,inp);limiterShaheen(a,e,t);}};
 assert.ok(c.procheRampe());c.action();pas({},5);assert.equal(e.mode,'soute');c.action('pilote');pas({},9);assert.equal(e.mode,'pilote');
 pas({climb:1},4);assert.equal(e.phase,'vol');
 const aller=(x,z,y,s,yaw=0)=>{for(let i=0;i<s*60;i++){const dx=x-e.x,dz=z-e.z,co=Math.cos(e.yaw),si=Math.sin(e.yaw),lx=dx*co-dz*si,lz=-(dx*si+dz*co),v=q=>Math.max(-.8,Math.min(.8,q*.45));pas({x:v(lx),z:v(lz),climb:Math.max(-1,Math.min(1,(y-e.y)*1.5)),turn:v(tour(yaw-e.yaw)*3)},1/60);if(Math.hypot(dx,dz)<.5&&Math.abs(y-e.y)<.3)return true;}return false;};
 const ici=()=>JSON.stringify({x:e.x,z:e.z,y:e.y,m:e.message,...sas.snapshot()});
 assert.ok(aller(17.2,-28,.9,14),'recentrage '+ici());assert.ok(aller(17.2,-10,.9,16),'sas '+ici());assert.ok(aller(17.2,12,.95,16),'vallée '+ici());assert.ok(!dansHangar(e.x,e.z));
 assert.ok(aller(0,34,12,24),'vol libre '+ici());
 // Trop haut devant l'entrée : le béton arrête l'appareil, il n'est jamais aspiré sous le linteau.
 assert.ok(aller(17.2,10,6,14));const y=e.y;aller(17.2,-10,6,5);assert.ok(e.z>0&&e.y>y-.6,'arrêté par le massif '+ici());
 assert.ok(aller(17.2,10,1,12));assert.ok(aller(17.2,-10,.95,18),'retour sas '+ici());assert.ok(aller(17.2,-24,.95,18),'retour hangar '+ici());
 assert.ok(aller(PLACE.shaheen.x,PLACE.shaheen.z,.9,14),'place '+ici());pas({climb:-1},4);assert.equal(e.phase,'sol',ici());assert.ok(gare('shaheen',e),ici());
});
test('à pied : les portes s’ouvrent aussi, et le laboratoire rend la main au refuge',()=>{
 const sas=creerSas('t01'),e={...PLACE.t01};let z=PORTES.interieure+3;for(let i=0;i<60*20&&z<4;i++){const v=versHangar({x:17.2,z}),s=sas.snapshot(),n=z+1.6/60;sas.step(1/60,e,{x:17.2,z});if(!sas.bloque(17.2,n+.3))z=n;assert.ok(Number.isFinite(v.z)&&s);}
 assert.ok(z>=4,'sortie à pied '+z);assert.ok(rentreAuRefuge(versVallee({x:0,z:39})));assert.ok(!rentreAuRefuge(versVallee({x:0,z:45})));
});
test('caméra : rayons continus à travers la porte, arrêtés par le massif et par une porte fermée',()=>{
 const {sas,t}=monterT01();assert.ok(t.impactVolume({x:17.2,y:2,z:-5},{x:17.2,y:2,z:5})!==null,'porte fermée');sas.etat.exterieure.open=1;assert.equal(t.impactVolume({x:17.2,y:2,z:-5},{x:17.2,y:2,z:5}),null);assert.ok(t.impactVolume({x:17.2,y:6.5,z:5},{x:17.2,y:6.5,z:-5})!==null,'linteau');
});
