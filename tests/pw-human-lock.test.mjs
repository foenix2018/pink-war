import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame,traceEnemyHit} from '../dist/game-logic.js';
import {createSuit6TargetLock} from '../dist/suit6-target-lock.js';
import {guardShot} from '../dist/m08-guard-neutralization.js';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';

function setup(hero='ghju'){
 const g=new ArenaGame([],()=>.5,null,hero);
 g.suitStats={level:6};g.nextWave=Infinity;g.player.x=0;g.player.z=0;g.enemies=[];
 g.weaponIndex=0;
 const camera=new T.PerspectiveCamera(60,1.3,.06,80);camera.position.set(0,1.32,0);camera.updateMatrixWorld();
 const direction=new T.Vector3(0,0,-1);
 const guards=[],hits=[],box={style:{},dataset:{},setAttribute(){},remove(){}};
 const doc={createElement:()=>box,body:{append(el){el.parentNode=this;}},documentElement:{clientWidth:800,clientHeight:600}};
 const lock=createSuit6TargetLock(T,{document:doc,traceEnemyHit});
 g.meleeLayers=new Set([()=>guards.filter(a=>a.live&&a.visible).map(a=>a.body)]);
 g.campaignPropTarget=(a,b,max,bullet)=>{
  if(bullet.hostile||bullet.partner||bullet.companion)return null;
  let hit=null;for(const guard of guards){if(!guard.live||!guard.visible||guard.p.hp<=0)continue;const result=guardShot(guard.p,a,b,hit?.t??max);if(result)hit=result;}return hit;
 };
 g.onCampaignPropImpact=(hit,{bullet})=>{hits.push(hit);const guard=guards.find(a=>a.p.id===hit.guardId);guard.p.hp-=bullet.damage;};
 const add=(id,x=1.5,z=-12,flags={})=>{
  const p={id,x,z,y:0,yaw:0,index:0,hp:500,...flags};
  const guard={p,live:true,visible:true,body:{guard:true,guardId:id,id:'human-janus:'+id,radius:.3,aimHeight:1.32,
   get x(){return p.x;},get z(){return p.z;},get hp(){return p.hp;},get elevation(){return p.y;},...flags}};
  guards.push(guard);return guard;
 };
 const update=(enabled=true)=>lock.update({game:g,camera,origin:camera.position,direction,enabled});
 return {g,camera,direction,guards,hits,box,lock,add,update};
}
for(const hero of ['ghju','lylu']){
 test(hero+' : garde humain indépendant de game.enemies, cadre HUD et tir natif',()=>{
  const h=setup(hero),a=h.add('human1');assert.equal(h.g.enemies.length,0);
  const old=h.camera.quaternion.clone();assert.equal(h.update(),a.body);assert.equal(h.box.style.display,'');assert.match(h.box.style.transform,/translate/);
  const ammo=h.g.ammo[h.g.weaponIndex];h.lock.fire(h.g,false,.016,h.camera.position,h.direction);assert.equal(h.g.ammo[h.g.weaponIndex],ammo);
  h.lock.fire(h.g,true,.016,h.camera.position,h.direction);assert.equal(h.g.ammo[h.g.weaponIndex],ammo-1);
  assert.ok(h.g.bullets[0].suit6Guide);assert(h.camera.quaternion.equals(old));
  for(let i=0;i<60&&h.g.bullets.length;i++){a.p.x+=.035;h.g.step(.012,{});}
  assert(h.hits.some(r=>r.guardId==='human1'));assert(a.p.hp<500);assert.equal(h.g.suit6Guide,null);
 });
 test(hero+' : posture accroupie, obstacle, allié et changement de zone',()=>{
  const h=setup(hero),a=h.add('human2',1,-12,{crouchBlend:1});assert.equal(h.update(),a.body);
  h.g.replaceObstacles([{x:0,z:-5,hx:3,hz:.2,y:0,height:3}]);assert.equal(h.update(),null);assert.equal(h.box.style.display,'none');
  h.g.replaceObstacles([]);assert.equal(h.update(),a.body);a.visible=false;
  assert.equal(h.lock.directionFor(h.camera.position,h.direction),h.direction);assert.equal(h.lock.target,null);
  a.visible=true;a.body.friendly=true;assert.equal(h.update(),null);a.body.friendly=false;
  a.body.civilian=true;assert.equal(h.update(),null);a.body.civilian=false;
  a.p.hp=0;assert.equal(h.update(),null);a.p.hp=500;
  assert.equal(h.update(),a.body);h.g.suitStats.level=5;assert.equal(h.update(),null);
 });
 test(hero+' : troupe normale (trooper), même verrou et condition',()=>{
  const h=setup(hero);
  const robot={id:'robot1',x:.4,z:-10,hp:100,aimHeight:1.3,form:'synth'};
  const soldier={id:'soldat1',x:1.5,z:-12,hp:100,aimHeight:1.32,form:'trooper'};
  h.g.enemies=[soldier];assert.equal(h.update(),soldier);
  h.g.enemies.push(robot);assert.equal(h.update(),soldier);
  soldier.hp=0;assert.equal(h.update(),robot);h.g.state='over';assert.equal(h.update(),null);
 });
}
test('garde cache robot, robot cache garde; aucune sélection involontaire',()=>{
 const h=setup(),a=h.add('front',0,-9);
 const r={id:'back',x:0,z:-15,hp:100,aimHeight:1.32,hitRadius:.6};h.g.enemies=[r];assert.equal(h.update(),a.body);
 a.p.x=6;assert.equal(h.update(),r);
 r.z=-8;a.p.x=0;a.p.z=-14;assert.equal(h.update(),r);h.lock.clear();assert.equal(h.update(),r);
});
test('garde derrière porte et arrêt immédiat lors du remplacement de scène',()=>{
 const h=setup(),a=h.add('stage1');assert.equal(h.update(),a.body);
 h.lock.fire(h.g,true,.016,h.camera.position,h.direction);const b=h.g.bullets[0];assert(b.suit6Guide);
 a.live=false;h.g.step(.012,{});assert.equal(b.suit6Guide,null);assert.equal(h.update(),null);assert.equal(h.hits.length,0);
});
test('aucun garde hors cône, hors champ, arrivée ou arme de mêlée',()=>{
 const h=setup(),a=h.add('outside',4,-10);assert.equal(h.update(),null);
 a.p.x=.5;a.p.z=-40;assert.equal(h.update(),null);
 a.p.z=-10;a.body.arrivalPending=true;assert.equal(h.update(),null);a.body.arrivalPending=false;
 assert.equal(h.update(false),null);assert.equal(h.update(),a.body);
});
test('paquet N20 : module de verrouillage embarqué équivalent, HUD et audio présents',()=>{
 const html=readFileSync(new URL('../dist/niveau20.html',import.meta.url),'utf8');
 const j=JSON.parse(html.match(/<script type="application\/json" id="pw-modules">(.*?)<\/script>/s)[1]);
 const modules=JSON.parse(gunzipSync(Buffer.from(j.__gzip__,'base64')));
 const expected=readFileSync(new URL('../dist/suit6-target-lock.js',import.meta.url),'utf8').replace("'./world-collision.js'","'pw/world-collision.js'");
 assert.equal(modules['suit6-target-lock.js'],expected);
 assert.ok(modules['combat-hud.js']);assert.match(modules['v32-campaign-entry.mjs'],/loadCombatSamples/);assert.match(modules['v32-campaign-entry.mjs'],/suitLock\.fire/);
});
test('Interlude III : roster natif des assaillants, pas des défenseurs',async()=>{
 // Comme dans le jeu, la montagne est chargée avant l'assaut : les assaillants entrent par son col.
 const {chargerMontagne}=await import('../dist/montagne-terrain.js?v=2'),{gunzipSync}=await import('node:zlib');
 await chargerMontagne(gunzipSync(readFileSync(new URL('../dist/assets/montagne/massif.bin.gz',import.meta.url))));
 const {creerAssaut}=await import('../dist/i3-assaut.js');
 // Execute the precise adapter declared by the real interlude entry.
 const source=readFileSync(new URL('../dist/i3-play.js',import.meta.url),'utf8');
 const block=source.slice(source.indexOf('function assaultLockRoster('),source.indexOf("import {createLightBudget}"));
 const getRoster=new Function('const assaultLockBodies=new WeakMap();'+block+'\nreturn assaultLockRoster;')();
 const assaut=creerAssaut({random:()=>.5,ligne:()=>false});
 assaut.lancer(0);for(let i=0;i<180;i++)assaut.avancer(.05,{x:1,y:32,z:-20,expose:false});
 const soldier=assaut.ennemis.find(e=>e.T.humain);assert(soldier);
 const roster=getRoster(assaut),body=roster.find(e=>e.id==='i3:'+soldier.id);
 assert(body);assert.equal(getRoster(assaut).find(e=>e.id===body.id),body);
 assert.equal(roster.length,assaut.ennemis.length);assert(!roster.some(e=>assaut.defenseurs.some(d=>e.id===d.id)));
 const h=setup();h.camera.position.set(soldier.x,soldier.y+soldier.T.haut*.6,soldier.z+10);h.camera.updateMatrixWorld();
 assert.equal(h.lock.update({game:h.g,camera:h.camera,origin:h.camera.position,direction:h.direction,enemies:[body]}),body);
 assaut.reprendre(0);assert.equal(h.lock.directionFor(h.camera.position,h.direction),h.direction);
});
