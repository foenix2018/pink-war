import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {MELEE_COMBO,MELEE_COOLDOWN,MELEE_DAMAGE,MELEE_COMBO_WINDOW,MELEE_FINISH_RECOVERY,meleeComboStep,forwardOf,updateMelee,meleeInContact} from '../dist/armor-combat.js';
import {meleePoseAt,blowTime,meleeKick} from '../dist/armor-feedback.js';

const game=()=>{const g=new ArenaGame([],()=>.5);g.nextWave=999;g.toSpawn=0;g.player.x=g.player.z=0;g.player.yaw=0;g.enableArmorShield();return g;};
const unit=(id,x,z,extra={})=>({id,form:'stalker',x,z,elevation:0,aimHeight:1.15,hp:1e5,maxHp:1e5,radius:.5,speed:0,awareness:'engaged',
  attackTimer:99,stunnedUntil:0,limpUntil:0,ranged:false,yaw:Math.atan2(-x,-z)+Math.PI,phase:0,alertedUntil:1e6,...extra});
const tick=(g,seconds,dt=.01)=>{for(let t=0;t<seconds;t+=dt){g.time+=dt;updateMelee(g);}};
const kinds=g=>g.drainEvents().filter(e=>e.type==='melee-start'||e.type==='melee').map(e=>e.type+':'+e.kind+(e.type==='melee'?(e.hit?':hit':':miss'):''));

test('un appui = un seul coup : rien ne s\'enchaîne tout seul',()=>{
  const g=game(),e=unit(1,0,-1.4);g.enemies=[e];
  assert.equal(meleeInContact(g),true);
  assert.equal(g.meleeCombo(forwardOf(0)),true);
  tick(g,3);
  assert.deepEqual(kinds(g),['melee-start:butt','melee:butt:hit'],'un seul coup, même en attendant longtemps');
  assert.ok(Math.abs((1e5-e.hp)-MELEE_DAMAGE*MELEE_COMBO[0].damage)<MELEE_DAMAGE*.05);
});

test('appuyer plusieurs fois enchaîne crosse, pied puis poing de la main libre',()=>{
  const g=game(),e=unit(1,0,-1.4);g.enemies=[e];
  assert.equal(g.meleeCombo(forwardOf(0)),true);tick(g,MELEE_COMBO[0].next+.02);
  assert.equal(g.meleeCombo(forwardOf(0)),true);tick(g,MELEE_COMBO[1].next+.02);
  assert.equal(g.meleeCombo(forwardOf(0)),true);tick(g,1);
  assert.deepEqual(kinds(g),['melee-start:butt','melee:butt:hit','melee-start:kick','melee:kick:hit','melee-start:punch','melee:punch:hit']);
  const expected=MELEE_DAMAGE*MELEE_COMBO.reduce((n,c)=>n+c.damage,0);
  assert.ok(Math.abs((1e5-e.hp)-expected)<expected*.05,'dégâts = crosse + pied + poing : '+(1e5-e.hp)+' / '+expected);
  assert.equal(g.meleeStage,null,'le poing ferme le combo');
});

test('un appui trop tôt est ignoré, un appui trop tard repart de la crosse',()=>{
  const g=game(),e=unit(1,0,-1.4);g.enemies=[e];
  assert.equal(g.meleeCombo(forwardOf(0)),true);
  tick(g,.2);assert.equal(g.meleeCombo(forwardOf(0)),false,'encore en train de frapper');
  assert.equal(g.melee(forwardOf(0)),false,'ni coup de crosse seul');
  tick(g,MELEE_COMBO[0].next+MELEE_COMBO_WINDOW+.3);
  assert.equal(meleeComboStep(g),0,'fenêtre expirée : retour à la crosse');
  g.drainEvents();
  assert.equal(g.meleeCombo(forwardOf(0)),true);tick(g,.5);
  assert.ok(kinds(g).includes('melee-start:butt'),'on repart bien de la crosse');
});

test('pas deux fois crosse et pied : trois coups différents, dans l\'ordre',()=>{
  assert.deepEqual(MELEE_COMBO.map(c=>c.kind),['butt','kick','punch']);
  for(const kind of ['butt','kick','punch']){assert.ok(meleePoseAt(blowTime(kind)*.4,kind),kind);assert.equal(meleePoseAt(blowTime(kind)+.05,kind),null);}
  assert.notDeepEqual(meleePoseAt(.17,'kick'),meleePoseAt(.17,'butt'));
  const g=game();g.meleeAt=5;g.meleeKind='punch';g.time=5+blowTime('punch')/2;assert.ok(meleeKick(g)>.95);
});

test('si la cible disparaît entre deux appuis, rien ne part dans le vide',()=>{
  const g=game(),e=unit(1,0,-1.4);g.enemies=[e];
  assert.equal(g.meleeCombo(forwardOf(0)),true);tick(g,MELEE_COMBO[0].next+.02);
  g.enemies=[];assert.equal(g.meleeCombo(forwardOf(0)),false,'pas de coup de pied sans cible à portée');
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

test('après le poing le délai de reprise est respecté, puis le combo repart de la crosse',()=>{
  const g=game();g.enemies=[unit(1,0,-1.4)];
  for(const c of MELEE_COMBO){assert.equal(g.meleeCombo(forwardOf(0)),true);tick(g,Math.max(c.next,MELEE_FINISH_RECOVERY)+.02);}
  g.enemies=[unit(2,0,-1.4)];
  g.drainEvents();assert.equal(g.meleeCombo(forwardOf(0)),true,'prêt à nouveau');tick(g,.5);
  assert.ok(kinds(g).includes('melee-start:butt'));
});

import {readFileSync} from 'node:fs';
test('le bouton Charge du HUD est strictement corps à corps : un coup par appui au contact, crosse sinon, jamais de grenade',()=>{
  const h=readFileSync(new URL('../dist/combat-hud.js',import.meta.url),'utf8');
  assert.match(h,/chargeButton\.disabled=!active\|\|!!game\.weapon\?\.melee/);
  assert.match(h,/kind==='charge'\)chargeAction\(\)/);
  assert.match(h,/g\.meleeInContact\?\.\(\)&&g\.meleeCombo\?\.\(\)/);
  const fn=h.slice(h.indexOf('function chargeAction()'),h.indexOf('// Native click provides'));
  assert.match(fn,/onAction\?\.\('melee'\)/);
  assert.doesNotMatch(fn,/onAction\?\.\('charge'\)/,'le bouton Charge ne lance plus de charge à impulsion');
  assert.doesNotMatch(fn,/canLaunch/);
  // le lancer reste sur le bouton Grenade
  assert.match(h,/kind==='grenade'\)\{if\(canLaunch\(\)\)onAction\?\.\('charge'\);\}/);
});
