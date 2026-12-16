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
