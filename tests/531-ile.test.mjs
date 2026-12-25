import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {creerChute,LARGAGE} from '../dist/ile-chute.js';
import {cadrer,distanceTexte} from '../dist/ile-repere.js';
import {ETAPES,GARDES,PATROUILLES,DEFENSES,RELAIS,PORTE_Z,creerTraversee,obstacles,hauteurIle,impactSol,lireIle,noterIle} from '../dist/ile-plan.js';
import {ArenaGame} from '../dist/game-logic.js';
import '../dist/ile-entree.js';
const lire=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8'),sol=(x,z)=>Math.max(0,hauteurIle(x,z)),T=creerTraversee();
const libre=(x,z,O,r=.36)=>T.canWalk(x,z,r)&&!O.some(o=>Math.abs(x-o.x)<o.hx+r&&Math.abs(z-o.z)<o.hz+r&&o.y+o.height>hauteurIle(x,z)+.4&&o.y<hauteurIle(x,z)+1.7);

test('chute : largage, détection et allumage sous 50 m, atterrissage doux sur la terrasse, à toute cadence',()=>{
 for(const [ips,mx,mz] of [[15,0,0],[30,1,0],[60,-1,1],[60,0,-1]]){
  const c=creerChute({sol}),vus={};let v=0;
  for(let i=0;i<ips*60&&c.phase!=='pose';i++){v=Math.max(v,-c.vy);c.avancer(1/ips,mx,mz,0);for(const e of c.vider())vus[e.type]=c.hauteur;}
  assert.equal(c.phase,'pose');assert.ok(v>45,'vraie chute libre');
  assert.ok(vus.detection<=50&&vus.detection>38,'détection '+vus.detection);assert.ok(vus.reacteurs<=50&&vus.reacteurs>25,'allumage '+vus.reacteurs);
  assert.ok(c.impact<2.5,'impact '+c.impact);assert.ok(libre(c.x,c.z,obstacles(),.2)||T.canWalk(c.x,c.z,.3),'posé sur le sol praticable');
 }
});
test('carré : la cible visible est encadrée, la cible hors champ reste au bord avec une direction',()=>{
 const f=1/Math.tan(.55),m=new Float64Array([f/1.7,0,0,0,0,f,0,0,0,0,-1,-1,0,0,-.1,0]);
 const a=cadrer(m,{x:0,y:0,z:-20});assert.ok(a.dedans&&Math.abs(a.x-.5)<1e-9);
 for(const p of [{x:60,y:0,z:-5},{x:-9,y:2,z:20},{x:0,y:0,z:30},{x:0,y:-900,z:-3}]){const c=cadrer(m,p);assert.equal(c.dedans,false);assert.ok(c.x>=.0999&&c.x<=.9001&&c.y>=.1599&&c.y<=.7601,JSON.stringify(c));}
 assert.ok(cadrer(m,{x:60,y:0,z:-5}).x>.8);assert.ok(cadrer(m,{x:-9,y:2,z:20}).x<.2);
 assert.equal(distanceTexte(49.6),'50 m');assert.equal(distanceTexte(1240),'1,2 km');
});
test('postes, patrouilles et reprises : tous sur un sol libre',()=>{
 const O=obstacles();assert.equal(GARDES.length,6);
 for(const g of GARDES)for(const [x,z] of [[g.x,g.z],...g.route])assert.ok(libre(x,z,O),g.id+' '+x+','+z);
 for(const [x,z] of PATROUILLES)assert.ok(libre(x,z,O),'patrouille '+x+','+z);
 for(const e of ETAPES){assert.ok(libre(e.depart.x,e.depart.z,O),e.id);assert.ok(libre(e.but.x,e.but.z,O),'but '+e.id);}
});
test('tourelles et caméras : au sol, adossées à un vrai solide, une caméra par réseau',()=>{
 const O=obstacles().filter(o=>o.kind!=='ordre-defense-base'&&o.height>.9);
 for(const n of DEFENSES){assert.ok(n.units.some(u=>u.id==='turret')&&n.units.some(u=>u.id!=='turret'));
  for(const u of n.units){assert.ok(T.canWalk(u.x,u.z,.3),u.name);const d=Math.min(...O.map(o=>Math.hypot(Math.max(0,Math.abs(u.x-o.x)-o.hx),Math.max(0,Math.abs(u.z-o.z)-o.hz))));assert.ok(d<1.5,u.name+' à '+d.toFixed(2));}}
});
test('le parcours se marche de la terrasse à la porte ; la porte fermée arrête, ouverte laisse passer',()=>{
 const chemin=(a,b,O)=>{const P=.5,cle=(i,j)=>i*1000+j,vus=new Set([cle(0,0)]),F=[[0,0]];
  for(let k=0;k<F.length;k++){const [i,j]=F[k],x=a.x+i*P,z=a.z+j*P;if(Math.hypot(x-b.x,z-b.z)<.8)return true;for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){const c=cle(i+u,j+v);if(vus.has(c))continue;vus.add(c);if(libre(x+u*P,z+v*P,O))F.push([i+u,j+v]);}}return false;};
 const F=obstacles(false),V=obstacles(true);
 assert.ok(chemin(ETAPES[0].depart,ETAPES[0].but,F));assert.ok(chemin(ETAPES[0].but,RELAIS,F));assert.ok(chemin(RELAIS,ETAPES[2].but,F));
 assert.ok(!chemin(ETAPES[2].but,{x:0,z:PORTE_Z-.6},F));assert.ok(chemin(ETAPES[2].but,{x:0,z:PORTE_Z-.6},V));
});
test('les tirs s’arrêtent sur le relief, pas dans le vide',()=>{
 const y=hauteurIle(0,-20);assert.equal(impactSol({x:0,y:y+1.6,z:-20},{x:0,y:y+30,z:-60}),null);
 const t=impactSol({x:0,y:y+1.6,z:-20},{x:0,y:y-6,z:-28});assert.ok(t>0&&t<1);assert.ok(Math.abs(y+1.6-7.6*t-hauteurIle(0,-20-8*t))<.1);
});
test('le moteur commun fait marcher le héros sur l’île',()=>{
 const g=new ArenaGame(obstacles(),()=>.5,creerTraversee(),'lylu');g.mode='campaign';g.reset('lylu');Object.assign(g.player,{x:0,z:8,elevation:hauteurIle(0,8),grounded:true});g.nextWave=Infinity;g.toSpawn=0;
 for(let i=0;i<240;i++)g.step(1/60,{x:0,z:-1,yaw:0,sprint:true});assert.ok(g.player.z<-8,'avance '+g.player.z);assert.ok(Math.abs(g.player.elevation-hauteurIle(g.player.x,g.player.z))<.1);
});
test('entrée du chapitre 19 : l’île d’abord ; casque, studio et citadelle déjà atteinte exceptés',()=>{
 const f=(q,s=null)=>globalThis.pinkWarsPasseParIle(new URLSearchParams(q),s&&JSON.stringify(s)),c={version:1,stage:3};
 assert.equal(f('character=lylu'),true);assert.equal(f('creator=play'),true);assert.equal(f('resume=0',c),true);assert.equal(f('',{version:1,stage:1}),true);
 assert.equal(f('',c),false);assert.equal(f('ile=0'),false);assert.equal(f('vr=1'),false);assert.equal(f('creator=control'),false);assert.equal(f('debug=1'),false);
 const h=lire('niveau19.html');assert.ok(h.indexOf('ile-entree.js')<h.indexOf('type="module"'));
});
test('reprise : pas de sauvegarde = largage ; sinon la dernière étape',()=>{
 const d=new Map(),s={getItem:k=>d.get(k)??null,setItem:(k,v)=>d.set(k,v),removeItem:k=>d.delete(k)};
 assert.equal(lireIle('ghju',s),-1);noterIle('ghju',1,s);assert.equal(lireIle('ghju',s),1);assert.equal(lireIle('lylu',s),-1);noterIle('ghju',-1,s);assert.equal(lireIle('ghju',s),-1);
});
test('décor, sons et images présents ; provenance des enregistrements',()=>{
 for(const z of ['ile','cote','drone'])for(const f of [z+'.bin.gz',z+'-lm.webp',z+'-lm-m.webp'])assert.ok(existsSync(new URL('../dist/assets/m19-ile/'+f,import.meta.url)),f);
 for(const f of ['chargement.webp','chargement-portrait.webp','ciel.webp'])assert.ok(statSync(new URL('../dist/assets/m19-ile/'+f,import.meta.url)).size>5000,f);
 const m=lire('audio/cc0-reacteur/manifest.json');assert.match(m,/CC0/);for(const f of ['allumage.mp3','poussee.wav']){assert.ok(m.includes(f));assert.ok(existsSync(new URL('../dist/audio/cc0-reacteur/'+f,import.meta.url)));}
});
