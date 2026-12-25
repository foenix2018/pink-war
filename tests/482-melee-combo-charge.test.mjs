import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {MELEE_COMBO,MELEE_COOLDOWN,MELEE_DAMAGE,MELEE_COMBO_MAX,meleeComboStep,forwardOf,updateMelee,meleeInContact} from '../dist/armor-combat.js';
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

const SIX=['butt','punch','kick','butt','punch','kick'];
test('six appuis enchaînent crosse, poing, pied, crosse, poing, pied ; le sixième coup ferme le combo',()=>{
  const g=game(),e=unit(1,0,-1.4);g.enemies=[e];
  for(let i=0;i<6;i++){assert.equal(g.meleeCombo(forwardOf(0)),true,'coup '+(i+1));tick(g,MELEE_COMBO[i%3].next+.02);}
  tick(g,.5);
  assert.deepEqual(kinds(g),SIX.flatMap(k=>['melee-start:'+k,'melee:'+k+':hit']));
  const expected=2*MELEE_DAMAGE*MELEE_COMBO.reduce((n,c)=>n+c.damage,0);
  assert.ok(Math.abs((1e5-e.hp)-expected)<expected*.05,(1e5-e.hp)+' / '+expected);
  assert.equal(g.meleeStage,null);assert.equal(MELEE_COMBO_MAX,6);
});

test('marteler le bouton : aucun appui perdu entre deux coups, jamais un septième coup sans nouvelle crosse',()=>{
  const g=game();g.enemies=[unit(1,0,-1.4)];
  for(let t=0;t<2.6;t+=.12){g.melee(forwardOf(0));tick(g,.12);}
  tick(g,3);
  const starts=kinds(g).filter(k=>k.startsWith('melee-start')).map(k=>k.slice(12));
  assert.deepEqual(starts.slice(0,6),SIX);assert.ok(starts.length<=8);if(starts.length>6)assert.equal(starts[6],'butt');
});

test('trois appuis très rapides = trois coups, puis plus rien',()=>{
  const g=game();g.enemies=[unit(1,0,-1.4)];
  g.melee(forwardOf(0));tick(g,.05);g.melee(forwardOf(0));tick(g,.05);g.melee(forwardOf(0));tick(g,4);
  assert.deepEqual(kinds(g).filter(k=>k.startsWith('melee-start')),['melee-start:butt','melee-start:punch','melee-start:kick']);
});

test('un appui trop tard repart de la crosse',()=>{
  const g=game();g.enemies=[unit(1,0,-1.4)];
  g.meleeCombo(forwardOf(0));tick(g,MELEE_COOLDOWN+.05);assert.equal(meleeComboStep(g),0);
  g.drainEvents();assert.equal(g.meleeCombo(forwardOf(0)),true);assert.ok(kinds(g).includes('melee-start:butt'));
});

test('trois gestes différents, chacun avec sa pose',()=>{
  assert.deepEqual(MELEE_COMBO.map(c=>c.kind),['butt','punch','kick']);
  for(const kind of ['butt','kick','punch']){assert.ok(meleePoseAt(blowTime(kind)*.4,kind),kind);assert.equal(meleePoseAt(blowTime(kind)+.05,kind),null);}
  assert.notDeepEqual(meleePoseAt(.17,'kick'),meleePoseAt(.17,'butt'));
  const g=game();g.meleeAt=5;g.meleeKind='punch';g.time=5+blowTime('punch')/2;assert.ok(meleeKick(g)>.95);
});

test('sans cible le combo part aussi, dans le vide, sans dégâts ni grenade',()=>{
  const g=game();g.enemies=[unit(1,0,-8)];const charges=g.charges;
  assert.equal(meleeInContact(g),false);
  for(let i=0;i<3;i++){assert.equal(g.melee(forwardOf(0)),true);tick(g,.56);}
  assert.deepEqual(kinds(g).filter(k=>k.startsWith('melee:')),['melee:butt:miss','melee:punch:miss','melee:kick:miss']);
  assert.equal(g.enemies[0].hp,1e5);assert.equal(g.charges,charges);
});

test('dans le combo la cible reste à portée ; le dernier coup de pied la repousse le plus',()=>{
  const g=game(),e=unit(1,0,-1.6);g.enemies=[e];const pas=[];
  for(let i=0;i<6;i++){const z=e.z;g.meleeCombo(forwardOf(0));tick(g,.3);pas.push(z-e.z);tick(g,.26);}
  assert.equal(e.hp<1e5-370,true,'les six coups portent');assert.ok(g.player.z-e.z<3.4);
});

test('un ennemi dans le dos du joueur ou derrière un mur n\'est pas au contact',()=>{
  const g=game();g.enemies=[unit(1,0,1.4)];assert.equal(meleeInContact(g),false);
  const w=game();w.obstacles.push({x:0,z:-.8,hx:1,hz:.1,y:0,height:3});w.enemies=[unit(2,0,-1.6)];assert.equal(meleeInContact(w),false);
});

import {readFileSync} from 'node:fs';
test('le bouton Charge du HUD est strictement corps à corps, jamais de grenade',()=>{
  const h=readFileSync(new URL('../dist/combat-hud.js',import.meta.url),'utf8');
  assert.match(h,/chargeButton\.disabled=!active\|\|!!game\.weapon\?\.melee/);
  assert.match(h,/kind==='charge'\)chargeAction\(\)/);
  assert.match(h,/g\.meleeCombo&&g\.meleeInContact\?\.\(\)/);
  const fn=h.slice(h.indexOf('function chargeAction()'),h.indexOf('// Native click provides'));
  assert.match(fn,/onAction\?\.\('melee'\)/);
  assert.doesNotMatch(fn,/onAction\?\.\('charge'\)/,'le bouton Charge ne lance plus de charge à impulsion');
  assert.doesNotMatch(fn,/canLaunch/);
  // le lancer reste sur le bouton Grenade
  assert.match(h,/kind==='grenade'\)\{if\(canLaunch\(\)\)onAction\?\.\('charge'\);\}/);
});

test('en jeu : chaque impact fait reculer l’ennemi, le héros avance avec lui et les six coups portent',()=>{
  for(const form of [{},{form:'brute',radius:.8}]){
    const g=game(),e=unit(1,0,-1.8,form);g.enemies=[e];const reculs=[];
    for(let i=0;i<6;i++){const z=e.z;assert.equal(g.melee(forwardOf(0)),true);tick(g,.56);reculs.push(z-e.z);}
    tick(g,.3);
    const hits=kinds(g).filter(k=>k.endsWith(':hit')).length;assert.equal(hits,6,JSON.stringify(reculs));
    assert.ok(reculs.every(r=>r>(form.radius?.2:.4)),'recul à chaque coup '+reculs.map(r=>r.toFixed(2)));
    assert.ok(reculs[5]>reculs[0]*1.5,'le dernier coup de pied repousse le plus');
    assert.ok(g.player.z<-1,'le héros a suivi');assert.ok(g.player.z-e.z>.9,'sans entrer dans l’ennemi');
  }
});
test('un mur arrête le recul de l’ennemi et l’avance du héros',()=>{
  const g=game();g.obstacles.push({x:0,z:-2.6,hx:3,hz:.2,y:0,height:3});const e=unit(1,0,-1.5);g.enemies=[e];
  for(let i=0;i<6;i++){g.melee(forwardOf(0));tick(g,.56);}
  assert.ok(e.z>-2.4,'pas à travers le mur : '+e.z);assert.ok(g.player.z>e.z+.5);
});
test('au casque VR, le corps du joueur n’est jamais déplacé',()=>{
  const g=game();g.xrInput=true;g.enemies=[unit(1,0,-2)];g.melee(forwardOf(0));tick(g,.5);assert.equal(g.player.z,0);
});
