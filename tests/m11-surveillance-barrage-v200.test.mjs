import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {createM11Mission} from '../dist/m11-mission.js';
import * as L from '../dist/m11-layout.js';
const key='pink-wars-m11-checkpoint-v1-ghju';
function setup(stage=2){
 const map=new Map([[key,JSON.stringify({version:1,stage,done:L.INTERACTIONS.slice(0,stage).map(p=>p.id)})]]);
 const notices=[],storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 const game=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal());
 const m=createM11Mission({game,storage,hooks:{notice:v=>notices.push(v)}});
 m.start({resume:true});
 const place=(x,z,elevation=12)=>Object.assign(game.player,{x,z,elevation,grounded:true,verticalSpeed:0});
 return {game,m,place,map,notices};
}
test('L’ancien point de combat déclenche les patrouilles mais pas le terminal',()=>{
 const {game,m,place,notices}=setup();
 place(-53,-10);m.update();
 assert.ok(m.groups().surveillance.deployed>0);assert.equal(m.interact(),null);
 const it=L.INTERACTIONS[2];place(it.x,it.z);
 assert.equal(m.interact(),null,'il faut encore sécuriser la cour');
 game.enemies.length=0;place(it.x,-5.80);
 assert.equal(m.interact(),null,'aucune activation à travers le mur');
 place(it.x,it.z);assert.equal(m.interact()?.id,'surveillance');
 assert.equal(m.stageId,'barrage');assert.ok(notices.at(-1).includes('BALISE'));
 assert.equal(m.interact(),null,'une commande déjà utilisée ne peut avancer deux fois');
});
test('N11 La flèche entre et ressort par le seuil ouest',()=>{
 const g=(i,x,z)=>L.guideTarget(i,{x,z,elevation:12});
 const {entry,inside,turn}=L.M11_SURVEILLANCE_LINK;
 assert.deepEqual(g(2,-51,-12),entry);
 assert.deepEqual(g(2,-49,-7.2),turn);
 assert.deepEqual(g(2,-50.5,-2.31),inside);
 assert.equal(g(2,-48.12,-2.31).id,'surveillance');
 assert.deepEqual(g(3,-46.8,-3.94),inside);
 assert.deepEqual(g(3,-48.12,-2.31),entry);
 assert.deepEqual(g(3,-51.65,-2.31),turn);
});
test('Une ancienne sauvegarde à la montée conserve la coupure de surveillance et le recul de sécurité',()=>{
 const {game,m,map}=setup(3);
 assert.equal(m.stageId,'barrage');assert.equal(game.player.x,-53);assert.equal(game.player.z,-10);
 assert.ok(m.done.includes('surveillance'));
 assert.deepEqual(JSON.parse(map.get(key)).done,['access','civils','surveillance']);
 m.restoreCheckpoint();assert.equal(game.player.x,-53);assert.ok(m.done.includes('surveillance'));
});
