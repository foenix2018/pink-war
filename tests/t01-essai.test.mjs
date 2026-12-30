// AEGIS T-01 : conduite (propulsion électrique), poste de tir, Gaby et Cara, terrain d'essai, page et liaison avec la planque.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {creerConduite,T01,braquageMax} from '../dist/t01-conduite.js';
import {creerTourelle,creerProtection,cibleAssistee,CANON} from '../dist/t01-tourelle.js';
import * as Terrain from '../dist/t01-terrain.js?v=2';
import {CIBLES,PLOTS,impact,siteMini} from '../dist/t01-plan.js';
import {T01_ARRIVEE,T01_STATION,essaiURL} from '../dist/aegis-t01.js';
const lire=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8'),plat=(mu=.74)=>creerConduite({sol:()=>0,adherence:()=>mu});
const rouler=(v,s,c,dt=1/60)=>{let choc=0;for(let t=0;t<s;t+=dt)choc=Math.max(choc,v.avancer(dt,c));return choc;};
// Pilote automatique du test : itinéraire élargi sur la grille des obstacles, puis poursuite d'un point devant le véhicule.
function creerPilote(T,marge=1.75){
 const st=.5,{x0,x1,z0,z1}=T.LIMITES,W=Math.round((x1-x0)/st),H=Math.round((z1-z0)/st),D=new Uint8Array(W*H),n=Math.ceil(marge/st);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){let q=0;for(let a=-n;a<=n&&!q;a++)for(let b=-n;b<=n;b++)if(Math.hypot(a,b)*st<=marge&&T.bloque(x0+(i+a+.5)*st,z0+(j+b+.5)*st)){q=1;break;}D[j*W+i]=q;}
 const cell=(x,z)=>[Math.round((x-x0)/st-.5),Math.round((z-z0)/st-.5)];
 return {chemin(a,b){
  const [ai,aj]=cell(...a),[bi,bj]=cell(...b),G=new Float32Array(W*H).fill(1e9),P=new Int32Array(W*H).fill(-1),O=[[0,aj*W+ai]];G[aj*W+ai]=0;
  while(O.length){let m=0;for(let i=1;i<O.length;i++)if(O[i][0]<O[m][0])m=i;const [,c]=O.splice(m,1)[0],ci=c%W,cj=c/W|0;if(Math.hypot(ci-bi,cj-bj)<3){const out=[];for(let k=c;k>=0;k=P[k])out.push([x0+(k%W+.5)*st,z0+((k/W|0)+.5)*st]);return out.reverse();}
   for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const i=ci+a,j=cj+b,k=j*W+i;if(i<0||j<0||i>=W||j>=H||D[k])continue;const g=G[c]+Math.hypot(a,b);if(g<G[k]){G[k]=g;P[k]=c;O.push([g+Math.hypot(i-bi,j-bj),k]);}}}
  return null;},
 suivre(v,ch,{vite=22,max=120}={}){let k=0,t=0,chocs=0,recul=0;const e=v.etat;
  while(k<ch.length-1&&t<max){while(k<ch.length-1&&Math.hypot(ch[k][0]-e.x,ch[k][1]-e.z)<Math.max(3,Math.abs(e.u)*.7))k++;
   const a=Math.atan2(-(ch[k][0]-e.x),-(ch[k][1]-e.z)),d=Math.atan2(Math.sin(a-e.yaw),Math.cos(a-e.yaw));if(Math.abs(d)>1.5&&recul<=0)recul=1.6;recul-=1/60;
   const lim=recul>0?0:Math.max(7,vite*(1-Math.abs(d)*1.4));
   if(v.avancer(1/60,recul>0?{volant:-Math.sign(d),frein:.8}:{volant:Math.max(-1,Math.min(1,d*2.4)),gaz:v.kmh<lim?.55:0,frein:v.kmh>lim+6?.5:0})>1.5)chocs++;t+=1/60;}
  return {arrive:k>=ch.length-1,t,chocs};}};
}

test('T-01 essai • accélération, frein, récupération et rayon de braquage plausibles pour un 4×4 électrique léger',()=>{
 const v=plat();v.poser(0,0,0);let t=0;while(v.kmh<80&&t<20){v.avancer(1/60,{gaz:1});t+=1/60;}assert.ok(t>4&&t<9,'0–80 en '+t.toFixed(1)+' s');
 while(v.kmh>50)v.avancer(1/60,{frein:1});let z=v.etat.z;while(v.kmh>.5)v.avancer(1/60,{frein:1});const freine=Math.abs(v.etat.z-z);assert.ok(freine>10&&freine<22,'50–0 en '+freine.toFixed(1)+' m');
 while(v.kmh<50)v.avancer(1/60,{gaz:1});const charge=v.etat.charge;z=v.etat.z;rouler(v,2,{});assert.ok(v.kmh<40,'lever de pied : ralentit seul');assert.ok(v.etat.charge>=charge,'l’énergie revient à la batterie');
 assert.ok(braquageMax(0)>braquageMax(25)*2,'le braquage se resserre avec la vitesse');
});
test('T-01 essai • les roues motrices sont à l’arrière : sans antipatinage l’arrière décroche, avec il tient',()=>{
 const angle=anti=>{const v=plat(.5);v.poser(0,0,0);v.etat.antipatinage=anti;while(v.kmh<32)v.avancer(1/60,{gaz:.6});let m=0;for(let i=0;i<150;i++){v.avancer(1/60,{gaz:1,volant:.7});m=Math.max(m,Math.abs(Math.atan2(v.etat.w,Math.max(1,Math.abs(v.etat.u)))));}return m;};
 assert.ok(angle(false)>angle(true)*1.8);assert.ok(angle(true)<.35);
});
test('T-01 essai • le résultat ne dépend pas du nombre d’images, un mur arrête, une côte se tient',()=>{
 const fin=dt=>{const v=plat();v.poser(0,0,0);rouler(v,4,{gaz:.7,volant:.15},dt);return v.etat;},a=fin(1/60),b=fin(1/20);assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<2.5);
 const mur=creerConduite({sol:()=>0,bloque:(x,z)=>z<-20});mur.poser(0,0,0);assert.ok(rouler(mur,6,{gaz:1})>2);assert.ok(mur.etat.z>-20);
 const cote=creerConduite({sol:(x,z)=>-z*.2,adherence:()=>.74});cote.poser(0,0,0);rouler(cote,3,{});assert.ok(Math.abs(cote.etat.z)<.3,'à l’arrêt en pente');rouler(cote,4,{gaz:1});assert.ok(cote.kmh>15);
});
test('T-01 essai • tout le terrain se parcourt en conduisant et les cibles restent visibles',()=>{
 const p=creerPilote(Terrain),v=creerConduite({sol:Terrain.solRoulant,adherence:Terrain.adherence,bloque:Terrain.bloque});
 assert.ok(!Terrain.bloque(Terrain.DEPART.x,Terrain.DEPART.z));v.poser(Terrain.DEPART.x,Terrain.DEPART.z,Terrain.DEPART.yaw);
 for(const but of [[2,-60],[2,-100],[0,20]]){const ch=p.chemin([v.etat.x,v.etat.z],but);assert.ok(ch,'chemin vers '+but);const r=p.suivre(v,ch);assert.ok(r.arrive,'arrivée à '+but);assert.ok(r.chocs<=4);}
 for(const [x,z] of PLOTS)assert.ok(!Terrain.bloque(x,z),'plot libre '+x+','+z);
 const L=CIBLES.map(c=>({...c,y:Terrain.solTerrain(c.x,c.z)+1.15,tombee:false}));
 for(const c of L){let vu=0;for(let x=-24;x<=26;x+=4)for(let z=-112;z<=36;z+=4){const d=Math.hypot(x-c.x,z-c.z);if(d>50||d<8||Terrain.bloque(x,z)||(x-c.x)*Math.sin(c.yaw)+(z-c.z)*Math.cos(c.yaw)<0)continue;
  const o={x,y:Terrain.solTerrain(x,z)+2.45,z},l=Math.hypot(c.x-x,c.y-o.y,c.z-z);if(impact(o,{x:(c.x-x)/l,y:(c.y-o.y)/l,z:(c.z-z)/l},CANON.portee,L).cible===c)vu++;}assert.ok(vu>=12,'cible '+c.x+','+c.z+' : '+vu+' postes');}
});
test('T-01 essai • Cara rend la tourelle plus vive et suit la cible, le canon chauffe puis se bloque, la cabine reste hors du tir',()=>{
 const ecart=cara=>{const t=creerTourelle();for(let i=0;i<30;i++)t.pointer(1/60,1.4,0,cara);return Math.abs(1.4-t.azimut);};assert.ok(ecart(true)<ecart(false)*.5);
 const c=[{x:1,y:0,z:-20},{x:0,y:0,z:-20,tombee:true}];assert.equal(cibleAssistee({x:0,y:0,z:0},{x:0,y:0,z:-1},c),c[0]);assert.equal(cibleAssistee({x:0,y:0,z:0},{x:1,y:0,z:0},c),null);
 const t=creerTourelle();let n=0;for(let i=0;i<60*12&&t.etat==='prete';i++)n+=t.avancer(1/60,true);assert.equal(t.etat,'surchauffe');assert.ok(n>=20&&n<=30);assert.equal(t.avancer(1/60,true),0);for(let i=0;i<60*5;i++)t.avancer(1/60,false);assert.equal(t.etat,'prete');
 assert.ok(siteMini(0)>siteMini(1.5));
});
test('T-01 essai • Gaby absorbe les chocs, puis le bouclier se recharge',()=>{
 const seul=creerProtection(),avec=creerProtection();seul.choc(7,false);avec.choc(7,true);assert.ok(seul.caisse<1);assert.equal(avec.caisse,1);assert.ok(avec.bouclier<1);
 for(let i=0;i<600;i++)avec.avancer(1/60,true);assert.equal(avec.bouclier,1);assert.equal(creerProtection().choc(1,true).absorbe,0);
});
test('T-01 essai • le modèle routier porte les pièces mobiles et les deux logements',()=>{
 const b=gunzipSync(readFileSync(new URL('../dist/assets/aegis-rd/aegis-t01-route.glb.gz',import.meta.url))),j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString()),noms=new Set(j.nodes.map(n=>n.name));
 for(const n of ['Volant','Direction_G','Direction_D','Roue_AR_G','Roue_AR_D','Roue_AV_G','Azimut','Canon','Mat','Sortie','Poste_GAB1','Poste_CAR14','Bouclier'])assert.ok(noms.has(n),n);
 const tri=j.meshes.flatMap(m=>m.primitives).reduce((s,p)=>s+j.accessors[p.indices].count/3,0);assert.ok(tri<140000,tri+' triangles');
});
test('T-01 essai • la console de la planque ouvre l’essai avec les sphères du banc, et le retour ramène devant l’engin',()=>{
 const u=new URL(essaiURL({characterId:'lylu',poste:'tireur',cara:true,quality:'low'}),'https://x/');assert.equal(u.pathname,'/t01-essai.html');assert.deepEqual(['character','poste','gaby','cara','quality'].map(k=>u.searchParams.get(k)),['lylu','tireur','0','1','low']);
 assert.equal(T01_ARRIVEE.x,T01_STATION.x);assert.equal(T01_ARRIVEE.elevation,T01_STATION.elevation);
 const q=lire('planque.js');assert.match(q,/enterT01\(action==='tireur'/);assert.match(q,/entrance'\)==='rd'/);
 const js=lire('t01-essai-play.js'),html=lire('t01-essai.html');assert.match(js,/createLevelFluidity/);assert.match(js,/createPauseMenu/);assert.match(js,/fluide\.tick/);
 for(const [,f] of html.matchAll(/(?:src|href)="\.\/([^"?]+)/g))assert.ok(existsSync(new URL('../dist/'+f,import.meta.url)),f);
 for(const nom of ['t01-essai-play.js','t01-vehicule.js','t01-hud.js','t01-sons.js','t01-plan.js'])for(const [,f] of lire(nom).matchAll(/from '\.\/([^'?]+)/g))assert.ok(existsSync(new URL('../dist/'+f,import.meta.url)),nom+' → '+f);
});
