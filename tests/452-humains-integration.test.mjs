import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync,statSync,existsSync} from 'node:fs';
import {ArenaGame} from '../dist/game-logic.js';
import {fortressWaveUnit} from '../dist/arena-defense.js';
import {enemySightPoint,rangedMuzzle,enemyDurability} from '../dist/enemy-combat.js';
const dist=f=>new URL('../dist/'+f,import.meta.url);
const BODIES=['ordre_m1','ordre_m3','ordre_f1','ordre_off','civ_m01','civ_m05','civ_m09','civ_f01','civ_f03','civ_f07','civ_med','civ_work'];

test('les douze corps humains et la bibliothèque de mouvements sont livrés avec leurs sources',()=>{
 for(const id of BODIES){const f=dist('assets/humans/'+id+'.glb');assert.ok(existsSync(f),id);const n=statSync(f).size;assert.ok(n>300_000&&n<1_500_000,id+' '+n);
  const head=readFileSync(f).subarray(0,4).toString();assert.equal(head,'glTF',id);}
 assert.ok(statSync(dist('assets/humans/human-clips.glb')).size>200_000);
 const src=readFileSync(dist('assets/humans/SOURCES.md'),'utf8');
 assert.match(src,/0943055db6ec570bcef9f2c8b41c9e5467c808f9/);assert.match(src,/MIT/);assert.match(src,/Mixamo/);
});
test('les soldats ORDRE humains entrent dans l\'arène à partir de la vague 2, pas avant',()=>{
 const w1=[...Array(12)].map((_,i)=>fortressWaveUnit(1,i).form);assert.ok(!w1.includes('trooper'),'vague 1 sans soldat');
 const w2=[...Array(12)].map((_,i)=>fortressWaveUnit(2,i).form);assert.ok(w2.includes('trooper'),'vague 2 avec soldat');
 const w5=[...Array(12)].map((_,i)=>fortressWaveUnit(5,i).form);assert.ok(w5.filter(f=>f==='trooper').length>=2);
});
test('un soldat ORDRE a un corps humain : taille de visée, rayon, vie et tir à hauteur de fusil',()=>{
 const g=new ArenaGame([],()=>.5);g.wave=2;
 let e=null;for(let i=0;i<40&&!e;i++){g.spawned=i;g.ordreTroopers=true;g.toSpawn=5;g.spawnEnemy();const c=g.enemies.at(-1);if(c.form==='trooper')e=c;}
 assert.ok(e,'un soldat est apparu');assert.equal(e.ranged,true);assert.ok(e.aimHeight>1.2&&e.aimHeight<1.5);assert.ok(e.radius<=.5&&e.hitRadius<=.5);
 assert.equal(e.hp,enemyDurability(2,'trooper'));assert.ok(e.hp<=180);
 const eye=enemySightPoint({...e,x:0,z:0,yaw:0});assert.ok(eye.y>1.4&&eye.y<1.8);
 const m=rangedMuzzle({...e,x:0,z:0,yaw:0});assert.ok(m.y>1.2&&m.y<1.6,'bouche à hauteur de fusil humain');
 const crouched=rangedMuzzle({...e,x:0,z:0,yaw:0,coverCrouch:1});assert.ok(crouched.y<m.y-.3,'le fusil baisse à l\'accroupi');
 g.ordreTroopers=false;g.enemies.length=0;g.spawned=3;g.spawnEnemy();assert.notEqual(g.enemies.at(-1).form,'trooper');
});
test('la scène branche le soldat humain et la foule de Vesper utilise des acteurs réalistes',()=>{
 const scene=readFileSync(dist('scene.js'),'utf8');
 assert.match(scene,/createTrooperEnemy/);assert.match(scene,/userData\.human/);assert.match(scene,/fallenHumans/);
 const vesper=readFileSync(dist('m00-vesper-life.js'),'utf8');
 assert.match(vesper,/createHumanActor/);assert.doesNotMatch(vesper,/loadCrowdPack/);
});

test('le soldat tire comme un humain : réaction, rafales, dispersion, chargeur et rechargement',async()=>{
 const {trooperInit,trooperReady,trooperAim,trooperAfterShot,trooperSpread,SOLDIER_TUNING}=await import('../dist/human-combat-ai.js');
 let s=7;const rng=()=>{s=(s*16807)%2147483647;return s/2147483647;};
 const e=trooperInit({burstRemaining:0},rng);
 assert.equal(trooperReady(e,10,false),false);assert.equal(trooperReady(e,10,true),false,'délai de réaction au premier contact');
 assert.ok(e.reactAt>10.25&&e.reactAt<11,'réaction entre 0,28 et 0,9 s');assert.equal(trooperReady(e,e.reactAt+.01,true),true);
 assert.equal(trooperReady(e,12,false),false);assert.equal(e.reactAt,null,'la réaction repart à zéro quand le contact est perdu');
 assert.ok(trooperSpread(e,30,0)>trooperSpread(e,5,0),'plus de dispersion à distance');assert.ok(trooperSpread(e,10,5)>trooperSpread(e,10,0),'plus de dispersion sur une cible qui court');
 const muzzle={x:0,y:1.4,z:0},target={x:0,y:1.5,z:-20};let far=0;for(let i=0;i<200;i++){const t=trooperAim(e,muzzle,target,0,rng);far=Math.max(far,Math.hypot(t.x-target.x,t.z-target.z));}
 assert.ok(far>.05&&far<4,'tir imprécis mais pas aberrant : '+far);
 let shots=0,reloads=0,bursts=[],cur=0,t=0;e.burstRemaining=0;
 for(let i=0;i<200;i++){const r=trooperAfterShot(e,t,rng);shots++;e.burstRemaining=r.burst;cur++;if(r.reload)reloads++;if(r.burst===0){bursts.push(cur);cur=0;}t+=r.wait;}
 assert.ok(reloads>=5&&reloads<=8,'un rechargement tous les '+SOLDIER_TUNING.mag+' coups : '+reloads);
 assert.ok(bursts.every(n=>n>=1&&n<=SOLDIER_TUNING.burst[1]),'rafales de 1 à 5 coups');assert.ok(bursts.some(n=>n>=3),'des vraies rafales');
 assert.ok(e.reloadUntil>0);
});
test('une manche réelle : le soldat réagit, tire par rafales, recharge et ne produit aucune valeur absurde',()=>{
 const g=new ArenaGame([],()=>.5);g.wave=2;g.toSpawn=0;g.nextWave=999;g.invulnerable=999;
 let e=null;for(let i=0;i<40&&!e;i++){g.spawned=i;g.spawnEnemy();const c=g.enemies.at(-1);if(c.form==='trooper')e=c;else g.enemies.pop();}
 assert.ok(e);Object.assign(e,{x:g.player.x,z:g.player.z-12,awareness:'engaged',yaw:Math.PI,lastSeenAt:g.time,lastKnownX:g.player.x,lastKnownZ:g.player.z});
 const shots=[],reloads=[];const ev=g.event.bind(g);g.event=(n,d)=>{if(n==='enemy-shot'&&d.form==='trooper')shots.push(g.time);if(n==='enemy-reload')reloads.push(g.time);return ev(n,d);};
 for(let i=0;i<60*40;i++)g.step(1/60,{x:0,z:0,yaw:0,moveYaw:0});
 assert.ok(shots.length>=8,'le soldat tire : '+shots.length);assert.ok(Number.isFinite(e.x)&&Number.isFinite(e.z)&&Number.isFinite(e.hp));
 assert.ok(shots[0]-0>=.2,'pas de tir instantané');
 const gaps=shots.slice(1).map((v,i)=>v-shots[i]);assert.ok(gaps.some(x=>x<.3),'rafales');assert.ok(gaps.some(x=>x>.8),'pauses entre les rafales');
});
