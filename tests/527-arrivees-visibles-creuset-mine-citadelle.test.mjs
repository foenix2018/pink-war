import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {ArenaGame} from '../dist/game-logic.js';
import {activeCampaignEnemies,visibleCampaignEnemies,campaignPortalSites} from '../dist/campaign-arrivals.js';
import {preferCampaignPatrol} from '../dist/campaign-physical-arrivals.js';
import {createSentinelHall,SENTINEL_HALL as P} from '../dist/m19bis-sentinel-plan.js';
import {createCreusetWavePads} from '../dist/m01-creuset-wave-pads.js';
const lire=f=>fs.readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');

function salle(){
 const g=new ArenaGame([{x:0,z:-20,hx:8,hz:.4,height:4}],()=>.5);
 g.state='playing';g.mode='campaign';g.nextWave=Infinity;g.campaignArrivalPolicy=true;g.time=1;
 Object.assign(g.player,{x:0,z:0,elevation:0,grounded:true});return g;
}
const pose=(g,x,z)=>{g.toSpawn=1;g.activePortals=[{id:1,x,z}];g.spawnEnemy();const e=g.enemies.at(-1);Object.assign(e,{x,z,homeX:x,homeZ:z,elevation:0,homeHeight:0});return e;};

test('en vue du joueur, une unité attend son portail ; hors de vue, elle patrouillait déjà',()=>{
 const g=salle(),vue=pose(g,0,-12);
 assert.equal(preferCampaignPatrol(g,vue),false);
 assert.equal(vue.arrivalPending,true);
 assert.ok(!visibleCampaignEnemies(g).includes(vue)&&!activeCampaignEnemies(g).includes(vue),'ni dessinée ni touchable avant le portail');
 const loin=pose(g,0,-30);
 assert.equal(preferCampaignPatrol(g,loin),true);
 assert.ok(activeCampaignEnemies(g).includes(loin));
 let portail=false;
 for(let i=0;i<240&&vue.arrivalPending;i++){g.player.hp=100;g.step(1/30,{});portail||=campaignPortalSites(g).some(s=>Math.hypot(s.x-vue.x,s.z-vue.z)<2);}
 assert.ok(portail,'un portail s’est ouvert à sa place');assert.equal(vue.arrivalPending,false);
});

test('Creuset : les vagues choisissent un point éloigné tant qu’il en reste un de libre',()=>{
 const spawns=[{x:4,z:0,y:0},{x:0,z:14,y:0},{x:-16,z:0,y:0}];
 const monde={stations:[{spawns}],canWalk:()=>true};
 const choix=createCreusetWavePads(monde),libres=choix(0,0,{x:0,z:0,elevation:0},[]);
 assert.equal(libres.length,2);assert.ok(libres.every(a=>Math.hypot(a.x,a.z)>9));
 // Les deux points éloignés occupés : le plus proche reste utilisable plutôt que de bloquer la vague.
 const pris=[{x:0,z:14,elevation:0},{x:-16,z:0,elevation:0}];
 assert.deepEqual(choix(0,0,{x:0,z:0,elevation:0},pris).map(a=>a.x),[4]);
});

test('Creuset et mine : règle d’arrivée active, portail présenté, tirs sur les seules unités entrées',()=>{
 for(const f of ['m01-creuset-play.js','niveau21.js']){
  const s=lire(f);
  assert.match(s,/campaignArrivalPolicy=true/,f);assert.match(s,/createCampaignArrivalPresentation\(/,f);
  assert.match(s,/for\(const e of activeCampaignEnemies\(game\)\)\{const h=traceEnemyHit/,f);
  assert.match(s,/preferCampaignPatrol\(game,e\)/,f);
 }
 assert.match(lire('niveau21.js'),/o\.visible=\(!e\.arrivalPending\|\|!!e\.arrivalVisible\);/,'un ennemi déjà entré reste visible, même lampe éteinte');
 assert.match(lire('ligne9-mission.js'),/cerbereDrones\.push\(drone\.id\);queueCampaignArrival\(game,drone\)/);
});

test('citadelle : la garnison du hall est en faction avant l’entrée, puis se retourne sans que rien n’apparaisse',()=>{
 const hall=createSentinelHall(),g=new ArenaGame([],()=>.5);
 g.state='playing';g.nextWave=Infinity;Object.assign(g.player,{x:P.start,z:P.z,elevation:P.y,grounded:true});
 hall.garnison(g);const ids=g.enemies.map(e=>e.id);
 assert.equal(ids.length,3);assert.ok(g.enemies.every(e=>e.awareness==='patrol'));
 g.player.x=P.reveal+1;hall.step(.05,g,true);
 assert.deepEqual(g.enemies.map(e=>e.id),ids);assert.ok(g.enemies.every(e=>e.awareness==='engaged'));
 hall.reset(true);g.enemies.length=0;hall.garnison(g);assert.equal(g.enemies.length,0,'hall déjà nettoyé');
});
