import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {FOUNDRY_VIGIE as S,foundryVigieSees,createFoundryVigie} from '../dist/m06-foundry-vigie.js';
import {buildCollisions,createTraversal,INTERACTIONS,OBJECTIVE_STATIONS,ENCOUNTERS} from '../dist/m06-layout.js';

test('foundry camera sits on the existing north relay and adds no obstruction or enemy',()=>{
 const relay=buildCollisions().find(b=>b.kind==='relay'&&b.x===50&&b.z===60);
 assert.ok(relay);
 assert.equal(relay.y+relay.height,S.y);
 assert.ok(Math.abs(S.x-relay.x)<relay.hx&&Math.abs(S.z-relay.z)<relay.hz);
 const control=INTERACTIONS.find(i=>i.id==='disj-1');
 const face=OBJECTIVE_STATIONS.find(i=>i.id==='disj-1');
 // The camera is still on top, the breaker now uses the cabinet's service face.
 assert.ok(Math.abs(face.x-(relay.x-relay.hx))<.04);
 assert.ok(face.x-control.x>.7&&face.x-control.x<control.radius);
 assert.ok(S.y-face.y>2);
 assert.equal(ENCOUNTERS.chaine.units.length,5);
});

test('Vigie respects obstruction, reacts to damage and powers off with the north breaker only',()=>{
 const scene=new T.Scene(),warnings=[],game=new ArenaGame(buildCollisions(),()=>.5,createTraversal());
 game.reset();const vigie=createFoundryVigie(T,scene,{notice:s=>warnings.push(s)});
 Object.assign(game.player,{x:0,z:88,elevation:0});vigie.update(game,[]);assert.equal(scene.children.length,0);
 Object.assign(game.player,{x:45.7,z:56.7,elevation:0});vigie.update(game,[]);
 assert.equal(vigie.snapshot().network,true,'en veille par défaut');assert.ok(vigie.snapshot().batches>0);
 assert.equal(foundryVigieSees({...game,blocked:()=>true}),false);
 vigie.update(game,['disj-2']);assert.equal(vigie.snapshot().detected,true);
 assert.match(warnings[0],/REPÉRÉE/);assert.equal(game.bullets.length,0);
 const start={x:45.7,y:1.61,z:56.7},end={x:50,y:3.34,z:59.78};
 assert.equal(vigie.hitbox(start,end,.25),null);
 assert.ok(vigie.hitbox(start,end,1));
 assert.ok(vigie.impact(game));assert.ok(vigie.impact(game));assert.equal(vigie.hitbox(start,end,1),null);
 assert.equal(vigie.snapshot().health,0);assert.equal(vigie.snapshot().network,false);
 vigie.reset();vigie.update(game,['disj-1']);assert.equal(vigie.snapshot().health,2);assert.equal(vigie.snapshot().network,false);
 vigie.update(game,[]);assert.equal(vigie.snapshot().network,true,'en veille par défaut, quelle que soit l’étape');
 vigie.dispose();assert.equal(scene.children.length,0);
});
