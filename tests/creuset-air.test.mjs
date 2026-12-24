import test from 'node:test';
import assert from 'node:assert/strict';
import {createHelmetAir,CHOKE} from '../dist/helmet-air.js';

const jeu=hp=>({time:0,state:'playing',player:{hp,shield:60,shieldDeployed:true},events:[],morts:0,
 event(type,data){this.events.push({type,...data});},damage(){this.morts++;this.player.hp=0;this.state='over';}});

test('Creuset : sans casque le héros s’étouffe après un court délai, le bouclier n’y change rien',()=>{
 const air=createHelmetAir(),g=jeu(100);
 assert.equal(air.tick(g,true),'alerte');assert.equal(g.player.hp,100);
 g.time=CHOKE.grace-.1;assert.equal(air.tick(g,true),null);
 g.time=CHOKE.grace;assert.equal(air.tick(g,true),'douleur');assert.equal(g.player.hp,100-CHOKE.damage);
 assert.equal(g.player.shield,60);assert.equal(g.events.at(-1).type,'damage');
});

test('Creuset : casque remis, plus aucune perte ; tête nue jusqu’au bout, la mission est perdue',()=>{
 const air=createHelmetAir(),g=jeu(20);air.tick(g,true);
 g.time=10;assert.equal(air.tick(g,false),null);g.time=20;assert.equal(air.tick(g,false),null);assert.equal(g.player.hp,20);
 assert.equal(air.tick(g,true),'alerte');
 for(let i=0;i<10&&g.state==='playing';i++){g.time+=CHOKE.grace+CHOKE.every;air.tick(g,true);}
 assert.equal(g.player.hp,0);assert.equal(g.morts,1);
});
