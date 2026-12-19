import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {MELEE_COMBO,MELEE_COOLDOWN,MELEE_DAMAGE,forwardOf,updateMelee,meleeInContact} from '../dist/armor-combat.js';
import {meleePoseAt,blowTime,meleeKick} from '../dist/armor-feedback.js';

const game=()=>{const g=new ArenaGame([],()=>.5);g.nextWave=999;g.toSpawn=0;g.player.x=g.player.z=0;g.player.yaw=0;g.enableArmorShield();return g;};
const unit=(id,x,z,extra={})=>({id,form:'stalker',x,z,elevation:0,aimHeight:1.15,hp:1e5,maxHp:1e5,radius:.5,speed:0,awareness:'engaged',
  attackTimer:99,stunnedUntil:0,limpUntil:0,ranged:false,yaw:Math.atan2(-x,-z)+Math.PI,phase:0,alertedUntil:1e6,...extra});
const tick=(g,seconds,dt=.01)=>{for(let t=0;t<seconds;t+=dt){g.time+=dt;updateMelee(g);}};
const kinds=g=>g.drainEvents().filter(e=>e.type==='melee-start'||e.type==='melee').map(e=>e.type+':'+e.kind+(e.type==='melee'?(e.hit?':hit':':miss'):''));

test('au contact le bouton Charge enchaîne coup de crosse, coup de pied et coup de poing de la main libre',()=>{
  const g=game(),e=unit(1,0,-1.4);g.enemies=[e];
  assert.equal(meleeInContact(g),true);
  assert.equal(g.meleeCombo(forwardOf(0)),true);
  tick(g,2);
  assert.deepEqual(kinds(g),['melee-start:butt','melee:butt:hit','melee-start:kick','melee:kick:hit','melee-start:punch','melee:punch:hit']);
  const expected=MELEE_DAMAGE*MELEE_COMBO.reduce((n,c)=>n+c.damage,0);
  assert.ok(Math.abs((1e5-e.hp)-expected)<expected*.05,'dégâts = crosse + pied + poing : '+(1e5-e.hp)+' / '+expected);
  assert.equal(g.meleeChain,null,'la chaîne est refermée');
});

test('pas deux fois crosse et pied : trois coups différents, dans l\'ordre',()=>{
  assert.deepEqual(MELEE_COMBO.map(c=>c.kind),['butt','kick','punch']);
  for(const kind of ['butt','kick','punch']){assert.ok(meleePoseAt(blowTime(kind)*.4,kind),kind);assert.equal(meleePoseAt(blowTime(kind)+.05,kind),null);}
  assert.notDeepEqual(meleePoseAt(.17,'kick'),meleePoseAt(.17,'butt'));
  const g=game();g.meleeAt=5;g.meleeKind='punch';g.time=5+blowTime('punch')/2;assert.ok(meleeKick(g)>.95);
});

test('la chaîne s\'arrête si un coup ne touche pas, et un second appui reste bloqué pendant la chaîne',()=>{
  const g=game(),e=unit(1,0,-1.4);g.enemies=[e];
  assert.equal(g.meleeCombo(forwardOf(0)),true);
  assert.equal(g.meleeCombo(forwardOf(0)),false,'pas de relance en cours de chaîne');
  assert.equal(g.melee(forwardOf(0)),false,'ni coup de crosse seul');
  tick(g,.3);g.enemies=[];            // la cible disparaît après la crosse
  tick(g,2);
  const k=kinds(g);assert.ok(!k.includes('melee-start:punch'),k.join());
  assert.equal(g.meleeChain,null);
});

test('hors de portée : pas de chaîne (le bouton Charge donne alors un simple coup de crosse, jamais une grenade)',()=>{
  const g=game();g.enemies=[unit(1,0,-8)];
  assert.equal(meleeInContact(g),false);assert.equal(g.meleeCombo(forwardOf(0)),false);
  assert.equal(g.charges>0,true);
});

test('un ennemi dans le dos du joueur ou derrière un mur n\'est pas au contact',()=>{
  const g=game();g.enemies=[unit(1,0,1.4)];assert.equal(meleeInContact(g),false);
  const w=game();w.obstacles.push({x:0,z:-.8,hx:1,hz:.1,y:0,height:3});w.enemies=[unit(2,0,-1.6)];assert.equal(meleeInContact(w),false);
});

test('après la chaîne le délai de reprise est respecté',()=>{
  const g=game();g.enemies=[unit(1,0,-1.4)];g.meleeCombo(forwardOf(0));tick(g,1.5);
  assert.equal(g.meleeCombo(forwardOf(0)),false,'encore en récupération');
  tick(g,MELEE_COOLDOWN);g.enemies=[unit(2,0,-1.4)];assert.equal(g.meleeCombo(forwardOf(0)),true,'prêt à nouveau');
});

import {readFileSync} from 'node:fs';
test('le bouton Charge du HUD est strictement corps à corps : chaîne au contact, crosse sinon, jamais de grenade',()=>{
  const h=readFileSync(new URL('../dist/combat-hud.js',import.meta.url),'utf8');
  assert.match(h,/chargeButton\.disabled=!active\|\|!\(meleeReady\(\)\|\|!!game\.meleeChain\)/);
  assert.match(h,/kind==='charge'\)chargeAction\(\)/);
  assert.match(h,/g\.meleeInContact\?\.\(\)&&g\.meleeCombo\?\.\(\)/);
  const fn=h.slice(h.indexOf('function chargeAction()'),h.indexOf('// Native click provides'));
  assert.match(fn,/onAction\?\.\('melee'\)/);
  assert.doesNotMatch(fn,/onAction\?\.\('charge'\)/,'le bouton Charge ne lance plus de charge à impulsion');
  assert.doesNotMatch(fn,/canLaunch/);
  // le lancer reste sur le bouton Grenade
  assert.match(h,/kind==='grenade'\)\{if\(canLaunch\(\)\)onAction\?\.\('charge'\);\}/);
});
