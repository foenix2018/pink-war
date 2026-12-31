// Massif du refuge : 1 280 m sur 1 280, exploré en 4×4 depuis le hangar, en Shaheen et à pied. Vrai relief, vraies commandes.
import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync,statSync} from 'node:fs';import {gunzipSync} from 'node:zlib';
import * as M from '../dist/montagne-terrain.js?v=2';
import * as V from '../dist/t01-vallee-terrain.js?v=hud-compact-1-pied-1';
import {creerPorte,creerTerrainSortie,limiterShaheen,dansHangar,PLACE} from '../dist/sortie-terrain.js';
import {creerConduite,braquageMax} from '../dist/t01-conduite.js';
import {creerPieton} from '../dist/t01-embarquement.js';
import {creerShaheenArcade,valleySurface} from '../dist/shaheen-arcade.js?v=hud-compact-1-pied-1';
const lire=f=>readFileSync(new URL('../dist/'+f,import.meta.url));
const avant=[V.bloque(-46,20),V.solTerrain(10,60)];
await M.chargerMontagne(gunzipSync(lire('assets/montagne/massif.bin.gz')));const m=M.massif(),T=m.T,aire=n=>T.aires.find(a=>a[0]===n);
const tour=a=>Math.atan2(Math.sin(a),Math.cos(a));
test('la carte dépasse un kilomètre sur un, raccordée sans marche à la vallée du refuge',()=>{
 assert.ok(M.X1-M.X0>=1000&&M.Z1-M.Z0>=1000);assert.ok(m.H.every(Number.isFinite));assert.ok(Math.max(...T.aires.map(a=>a[2]))>280,'le sommet domine le refuge');
 // Bord libre du cœur : le sol de la vallée et celui du massif se touchent.
 let pire=0;for(let x=-20;x<=36;x+=1)if(!V.bloque(x,49.7))pire=Math.max(pire,Math.abs(V.solTerrain(x,49.9)-M.solMassif(x,50)));assert.ok(pire<.35,'marche '+pire);
 assert.equal(avant[0],true);assert.ok(Number.isFinite(avant[1]));
});
test('toutes les pistes sont ouvertes : ni arbre, ni rocher, ni pente infranchissable sur 2,6 m de large',()=>{
 let L=0;for(const [n,p]of T.pistes.entries())for(let k=1;k<p.length;k++){const [x0,z0]=p[k-1],[x1,z1]=p[k],l=Math.hypot(x1-x0,z1-z0);L+=l;for(let q=0;q<l;q+=.5)for(const o of [-1.3,0,1.3]){const x=x0+(x1-x0)*q/l-(z1-z0)/l*o,z=z0+(z1-z0)*q/l+(x1-x0)/l*o;if(!M.dansCarte(x,z)||M.dansCoeur(x,z)||z>539)continue;assert.ok(!V.bloque(x,z),`piste ${n} : ${x.toFixed(1)}, ${z.toFixed(1)}`);}}
 assert.ok(L>4000,'longueur '+L);
});
test('lieux : aires planes où le Shaheen se pose, bâtiments pleins, lac infranchissable en 4×4',()=>{
 for(const [n,x,z,,r]of T.aires){let a=1e9,b=-1e9;for(let i=-3;i<=3;i++)for(let j=-5;j<=5;j++){const h=V.solRoulant(x+i,z+j);a=Math.min(a,h);b=Math.max(b,h);assert.ok(!V.bloque(x+i,z+j),n);}assert.ok(b-a<.45,n+' '+(b-a)+' r'+r);}
 for(const nom of ['tour','cabane','relais']){const l=T.lieux.find(l=>l[0]===nom);assert.ok(V.bloque(l[1],l[3]),nom);}
 const [x,z,y]=T.lac;assert.ok(V.bloque(x,z)&&M.surfaceMassif(x,z)===y);
});
test('arbres : le tronc arrête le 4×4 et les tirs, la cime arrête l’appareil, la caméra passe',()=>{
 let n=0;for(let i=0;i<m.arbres.nb&&n<200;i+=97){const x=m.arbres.x[i],z=m.arbres.z[i],h=m.arbres.h[i];if(!M.dansCarte(x,z,30))continue;n++;assert.ok(V.bloque(x,z));assert.ok(M.surfaceMassif(x,z)>=m.arbres.y[i]+h*.98);
  const y=m.arbres.y[i]+1.2,a={x:x-15,y,z},b={x:x+15,y,z};if(h>9)assert.ok(V.impactVolume(a,b)!==null);}
 assert.ok(n>100);
});
test('caméra et tirs : le relief arrête les rayons, dans le massif comme à cheval sur la vallée',()=>{
 const [,x,z,y]=aire('belvedere');assert.equal(V.impactSol({x,y:y+2,z},{x:x+6,y:y+3,z}),null);const k=V.impactSol({x,y:y+2,z},{x,y:y-10,z});assert.ok(Math.abs(k*12-2)<.1);
 const t=V.impactSol({x:0,y:4,z:20},{x:0,y:4,z:-200});assert.ok(t!==null&&t<.2,'la falaise du refuge '+t);
 assert.ok(V.impactSol({x:0,y:60,z:-20},{x:0,y:62,z:-200})!==null);
});
// Conducteur ordinaire : il ralentit avant l'épingle, et recule d'un coup de volant s'il touche.
function suivre(c,sas,points,{vmax=10,duree}){
 const e=c.etat;let k=0,choc=0,n=0,arret=0,recule=0,reculs=0;const dt=1/60;
 const virage=i=>{let a=0,l=0;for(let j=i;j<points.length-1&&l<24;j++){const p=j?points[j-1]:[e.x,e.z],q=points[j],r=points[j+1];l+=Math.hypot(q[0]-p[0],q[1]-p[1]);a+=Math.abs(tour(Math.atan2(r[0]-q[0],r[1]-q[1])-Math.atan2(q[0]-p[0],q[1]-p[1])));}return a;};
 while(k<points.length&&n++<duree*60){const [x,z]=points[k],d=Math.hypot(x-e.x,z-e.z);const q=points[k+1];if(d<3.6||d<10&&q&&(Math.hypot(q[0]-e.x,q[1]-e.z)<Math.hypot(q[0]-x,q[1]-z)||Math.abs(tour(Math.atan2(-(x-e.x),-(z-e.z))-e.yaw))>1.3)){k++;continue;}
  const vise=tour(Math.atan2(-(x-e.x),-(z-e.z))-e.yaw),v=Math.max(2.6,vmax*(1-Math.min(1,virage(k)*.42+Math.abs(vise)*1.6))),u=Math.abs(e.u),volant=Math.max(-1,Math.min(1,Math.atan2(2*3.11*Math.sin(vise),Math.max(2.4,Math.min(d,7)))/braquageMax(e.u)));
  sas?.step(dt,e);arret=u<.4?arret+dt:0;if(arret>1.2&&!recule){recule=1.8;reculs++;arret=0;}recule=Math.max(0,recule-dt);
  choc=Math.max(choc,c.avancer(dt,{volant:recule?-volant:volant,gaz:recule?0:u<v?.85:0,frein:recule?.7:u>v+1?.7:0,...(dansHangar(e.x,e.z,e.y)?{vmax:6,serre:true}:{})}));}
 return {arrive:k===points.length,k,choc,reculs,t:n/60,x:e.x,z:e.z,y:e.y};
}
// Au col de l'ouest, la route du lac et celle du belvédère repartent par où l'on arrive : demi-tour sur l'esplanade.
const demiTour=[[-352,-224],[-361,-221.5],[-368,-225],[-368,-232],[-361,-235.5],[-352,-234]];
const conduite=t=>creerConduite({sol:t.solRoulant,adherence:t.adherence,bloque:t.bloque,transmission4x4:true,rouesTerrain:true});
test('T-01 : du hangar au lac par la piste de l’ouest, sans quitter le volant',()=>{
 const sas=creerPorte('t01');let c;const t=creerTerrainSortie('t01',sas,()=>c?.etat.y||0);c=conduite(t);c.poser(PLACE.t01.x,PLACE.t01.z,PLACE.t01.yaw);
 const r=suivre(c,sas,[[31.9,-15],[26.5,-10],[18.6,-7],[17.2,2],[13,9],[4,18],[0,27],[0,40],...T.pistes[0],...T.pistes[2],...demiTour,...T.pistes[3].slice(1)],{duree:900});assert.ok(r.arrive,JSON.stringify(r));process.env.VOIR&&console.log('lac',r);assert.ok(r.y>95,'altitude du lac '+r.y);assert.ok(r.choc<6&&r.reculs<=4,JSON.stringify(r));
});
test('T-01 : tour de guet, belvédère et vallée du sud',()=>{
 for(const [nom,liste]of [['guet',[4,7]],['belvedere',[2,6]],['sud',[1]]]){const c=conduite(V),p=liste.flatMap((i,k)=>k&&liste[k-1]===2?[...demiTour,...T.pistes[i].slice(1)]:T.pistes[i]).filter(q=>q[1]<510);c.poser(p[0][0],p[0][1],Math.atan2(-(p[2][0]-p[0][0]),-(p[2][1]-p[0][1])));const r=suivre(c,null,p,{duree:900});assert.ok(r.arrive&&r.reculs<=4,nom+' '+JSON.stringify(r));process.env.VOIR&&console.log(nom,r);}
});
test('falaise du refuge : pleine vue d’avion, et rien ne la traverse',()=>{
 // Au-dessus de la roche (crête, flancs), l'appareil est toujours tenu au-dessus d'elle, y compris là où la vallée d'origine n'avait rien.
 for(let x=-43;x<=43;x+=2)for(let z=-13.5;z<=-11;z+=.5)assert.ok(valleySurface(x,z,V.solTerrain)>14,`${x} ${z}`);
 for(const s of [-1,1])for(let z=-13;z<=5;z+=1)assert.ok(valleySurface(s*42,z,V.solTerrain)>20,`flanc ${s*42} ${z}`);
 // Raccord : la montagne est à la hauteur de la crête, sans fossé derrière.
 for(let x=-42;x<=42;x+=2)assert.ok(Math.abs(M.solMassif(x,-15.8)-M.dessusFalaise(x,-13.8))<4.5,'crête '+x);
 for(const s of [-1,1])for(let z=-12;z<=3;z+=1)assert.ok(M.solMassif(s*46,z)>20,`flanc ${s*46} ${z} ${M.solMassif(s*46,z)}`);
 assert.ok(statSync(new URL('../dist/assets/vallee/vallee-coeur.bin.gz',import.meta.url)).size<3e6);
});
test('bord de carte : tout s’arrête avant le vide',()=>{
 for(const [x,z]of [[-625,0],[625,0],[0,-705],[0,545]]){assert.ok(V.bloque(x,z));}assert.equal(M.surfaceMassif(-632,0),Infinity);
});
test('Shaheen : décolle du hangar, survole la montagne vite et haut, se pose au sommet, puis repart',()=>{
 const sas=creerPorte('shaheen');let e=null;const t=creerTerrainSortie('shaheen',sas,()=>e?.y??0),c=creerShaheenArcade(t,PLACE.shaheen);e=c.e;const dt=1/60;let vmax=0;
 const pas=(inp,s=dt)=>{for(let i=0;i<s*60;i++){sas.step(dt,e,e.mode==='pied'?e.pied:null);const a={...e};c.avancer(dt,inp);limiterShaheen(a,e,t);vmax=Math.max(vmax,Math.hypot(e.vx,e.vz));}};
 const vers=(x,z,y,s,tol=2.5)=>{for(let i=0;i<s*60;i++){const dx=x-e.x,dz=z-e.z,D=Math.hypot(dx,dz),co=Math.cos(e.yaw),si=Math.sin(e.yaw),lx=dx*co-dz*si,lz=-(dx*si+dz*co),q=Math.min(1,D/(6+Math.hypot(e.vx,e.vz)*1.2))/Math.max(1e-6,D);pas({x:lx*q,z:lz*q,climb:Math.max(-1,Math.min(1,(y-e.y)*.6))});if(D<tol&&Math.abs(y-e.y)<1)return true;}return false;};
 assert.ok(c.action());pas({},14);pas({climb:1},3);const ici=()=>JSON.stringify({x:e.x,y:e.y,z:e.z,m:e.message});
 assert.ok(vers(17.2,-28,.9,14,.6)&&vers(17.2,-10,.9,16,.6)&&vers(17.2,14,1.2,16),'sortie '+ici());
 assert.ok(vers(0,30,45,40),'montée '+ici());assert.ok(vers(60,150,120,60,8),'vallée '+ici());assert.ok(vmax>20,'vitesse en altitude '+vmax);
 const [,x,z,y]=aire('sommet');assert.ok(vers(x,z+60,y+30,90,8),'approche '+ici());assert.ok(vers(x,z,y+8,60,1.2),'sommet '+ici());pas({climb:-1},8);assert.equal(e.phase,'sol',ici());assert.ok(Math.abs(e.y-y)<1,ici());
 assert.ok(c.action());pas({},16);assert.equal(e.mode,'pied',ici());assert.ok(e.pied.y>y-1.5);
 // Retour : du sommet à la porte du refuge, puis dans le hangar, posé.
 assert.ok(c.action());pas({},16);assert.equal(e.mode,'pilote',ici());pas({climb:1},7);assert.ok(e.y>y+15,'redécollage '+ici());
 assert.ok(vers(60,150,150,60,10)&&vers(17.2,70,45,40,5)&&vers(17.2,24,4,40,1.2),'approche de la porte '+ici());
 for(let i=0;i<600&&Math.abs(tour(e.yaw))>.02;i++)pas({turn:Math.max(-1,Math.min(1,-tour(e.yaw)*2))});
 assert.ok(vers(17.2,10,1.4,20,.6)&&vers(17.2,-12,1,25,.8)&&vers(17.2,-28,1,20,.8),'rentrée '+ici());pas({climb:-1},5);assert.equal(e.phase,'sol',ici());assert.ok(dansHangar(e.x,e.z,e.y));
});
test('Shaheen : jamais sous le relief ni dans un arbre, même manche au sol à pleine vitesse',()=>{
 const t={...V,surface:(x,z)=>M.auMassif(x,z)?M.surfaceMassif(x,z):Infinity,vaste:()=>true},[,x,z,y]=aire('col-ouest'),c=creerShaheenArcade(t,{x,z,yaw:2.6}),e=c.e;Object.assign(e,{mode:'pilote',phase:'vol',y:y+60});
 for(let i=0;i<60*60;i++){c.avancer(1/60,{z:1,turn:Math.sin(i/170)*.5,climb:i%900<500?-.5:.4});assert.ok(e.y>=M.solMassif(e.x,e.z)-.05,`sous terre ${e.x} ${e.y} ${e.z}`);if(e.phase==='sol')e.phase='vol';}
});
test('la page du Shaheen transmet le grand espace au pilotage (sinon : plafond de 30 m)',()=>{assert.match(lire('shaheen-essai-play.js').toString(),/const terrain=\{[^;]*vaste:raw\.vaste\|\|/);assert.equal(creerTerrainSortie('shaheen',creerPorte('shaheen'),()=>50).vaste(0,60),true);});
test('à pied : on marche sur la montagne, au-dessus du hangar compris',()=>{
 const [,x,z]=aire('lac'),p=creerPieton({sol:V.solRoulant,bloque:V.bloque},{x:x+8,z,yaw:0});p.poser({x,z:z+6},0);for(let i=0;i<60*4;i++)p.avancer(1/60,{z:1});assert.ok(Math.hypot(p.etat.x-x,p.etat.z-z-6)>5);
 assert.ok(!dansHangar(20,-30,30)&&dansHangar(20,-30,0));
});
test('téléphone : données et images légères, version compressée pour chaque image',()=>{
 const o=f=>statSync(new URL('../dist/assets/montagne/'+f,import.meta.url)).size;let s=o('massif.bin.gz');for(const f of ['sol','poids','detail','rameau','lointain','herbes','ciel','sol-loin','poids-loin']){assert.ok(o(f+'.webp')>1e4);s+=o(f+'-m.pwt.gz');const e=gunzipSync(lire('assets/montagne/'+f+'-m.pwt.gz')),R=lire('m18-rendu.js').toString();assert.ok(R.includes(`RGBA_ASTC_${e[8]}x${e[8]}_Format`),f+' : format '+e[8]+' inconnu du jeu');}assert.ok(s<7e6,'téléchargement téléphone '+s);
});
test('rivière : elle sépare le refuge de Vesper, d’un bord à l’autre de la carte, sans gué pour le 4×4',()=>{
 for(let x=M.X0+22;x<M.X1-22;x+=6){const r=M.riviereEn(x);assert.ok(r.demi>55&&r.z>380&&r.z<520,'axe '+x);
  if(Math.abs(x-T.pont[0])<T.pont[4]+8)continue;assert.ok(M.profondeurRiviere(x,r.z)>4,'fond '+x);assert.ok(M.bloqueMassif(x,r.z),'gué '+x);
  let large=0;for(let z=r.z-90;z<r.z+90;z+=2)if(M.profondeurRiviere(x,z)>M.GUE)large+=2;assert.ok(large>70,'largeur '+x+' '+large);
  assert.equal(M.surfaceMassif(x,r.z),r.y);}
 assert.ok(M.riviereEn(-600).y<M.riviereEn(600).y,'elle descend vers l’ouest');
 for(let i=0;i<T.arbres.nb;i++){const a=M.massif().arbres;if(a.z[i]>300)assert.ok(M.profondeurRiviere(a.x[i],a.z[i])<0,'arbre dans l’eau');}
});
test('pont de Vesper : tablier plein et plat, garde-corps, barrage d’ORDRE au bout',()=>{
 const [x,z0,z1,y,demi]=T.pont;assert.ok(z1-z0>110);
 for(let z=z0-6;z<z1+4;z+=1)for(const d of[-3.4,0,3.4]){assert.ok(Math.abs(M.roulantMassif(x+d,z)-y)<.12,`tablier ${d} ${z} ${M.roulantMassif(x+d,z)}`);assert.ok(!M.bloqueMassif(x+d,z),`libre ${d} ${z}`);}
 for(const s of[-1,1])assert.ok(M.bloqueMassif(x+s*(demi+.28),(z0+z1)/2),'garde-corps');
 assert.ok(M.bloqueMassif(x,z1+7),'barrage');const m=(z0+z1)/2,t=M.rayonSol({x,y:y+5,z:m},{x,y:y-5,z:m});assert.ok(Math.abs(t-.5)<.02,'on ne tire pas à travers');
});
test('T-01 : du hangar au bout du pont de Vesper',()=>{
 const sas=creerPorte('t01');let c;const t=creerTerrainSortie('t01',sas,()=>c?.etat.y||0);c=conduite(t);c.poser(PLACE.t01.x,PLACE.t01.z,PLACE.t01.yaw);
 const r=suivre(c,sas,[[31.9,-15],[26.5,-10],[18.6,-7],[17.2,2],[13,9],[4,18],[0,27],[0,40],...T.pistes[0],...T.pistes[1].slice(1),[T.pont[0],T.pont[1]+4],[T.pont[0],T.pont[2]-3]],{duree:300});assert.ok(r.arrive,JSON.stringify(r));process.env.VOIR&&console.log('pont',r);
});
test('chaînes lointaines : elles prolongent la carte sans marche au bord, montagnes au nord, plaine au sud',()=>{
 for(const leger of[false,true]){const L=M.reliefLointain(T,leger),h=(x,z)=>L.H[Math.round((z-L.z0)/L.pas)*L.n+Math.round((x-L.x0)/L.pas)];
  for(let k=0;k<=1280;k+=L.pas)for(const [x,z]of[[M.X0+k,M.Z0],[M.X0+k,M.Z1],[M.X0,M.Z0+k],[M.X1,M.Z0+k]])assert.ok(Math.abs(h(x,z)-M.solMassif(x,z))<.12,`bord ${x} ${z}`);
  let nord=-99,sud=-99;for(let x=-2400;x<=2400;x+=40)for(let z=0;z<1600;z+=40){nord=Math.max(nord,h(x,-1000-z));if(Math.abs(x)<900)sud=Math.max(sud,h(x,900+z));}assert.ok(nord>380,'nord '+nord);assert.ok(sud<0,'sud '+sud);}
});
