import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createCerbereEncounter} from '../dist/m01bis-defense-play.js';
import {CERBERE_HP,CERBERE_CHECKPOINT,CERBERE_SPAWN} from '../dist/m01bis-cerbere-config.js';
import {canOccupy} from '../dist/m01bis-world.js';
const setup=hero=>{
 let won=0, lost=0;const api=createCerbereEncounter({T,hero,scene:new T.Scene(),done:()=>won++,failed:()=>lost++});
 assert.ok(api.start());
 const p={...CERBERE_CHECKPOINT};
 const aim=()=>({origin:{x:p.x,y:1.55,z:p.z},direction:{x:0,y:0,z:1}});
 return {api,p,e:()=>api.game.enemies[0],update:()=>api.update(p,1/60,false,aim),won:()=>won,lost:()=>lost};
};
test('Cerbère V16 contains seven animations and the same 15 lightweight mesh batches',()=>{
 const b=readFileSync(new URL('../dist/assets/m01bis/cerbere-omega-v16.glb',import.meta.url));
 const j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));
 assert.equal(j.meshes.length,15);
 assert.ok(j.extensionsUsed.includes('EXT_meshopt_compression'));
 assert.deepEqual(j.animations.map(a=>a.name),['Repos','Depart','Marche','Trot','Course','Saut','Freinage']);
 assert.ok(b.length<2_000_000);
});
test('both heroes fight one 2,000-HP boss, and an actual projectile reaches its chassis',()=>{
 for(const hero of ['ghju','lylu']){
  const f=setup(hero), monster=f.e(),g=f.api.game;
  assert.equal(g.enemies.length,1);assert.equal(monster.hp,2000);assert.equal(monster.maxHp,CERBERE_HP);
  assert.ok(canOccupy(monster.x,monster.z,1.04,...Array(10).fill(true)));
  g.bullets.push({id:99,x:monster.x,y:1.56,z:monster.z-4,vx:0,vy:0,vz:320,damage:100,life:1,weapon:'r9'});
  f.update();assert.ok(monster.hp<2000&&monster.hp>1800);assert.equal(f.won(),0);
  g.damageEnemy(monster,2100,{x:monster.x,y:1.5,z:monster.z},'chassis',1);
  f.update();f.update();assert.equal(f.won(),1);assert.equal(g.enemies.length,0);
 }
});
test('chases quickly, warns before attacking, can be dodged laterally and stays out of scenery',()=>{
 const f=setup('ghju'), e=f.e(),g=f.api.game; const states=new Set();
 const start=CERBERE_SPAWN.z;const startHp=g.player.hp;
 for(let i=0;i<220;i++){
  f.update();states.add(e.bossMotion);
  if(e.bossMotion==='rush') f.p.x=123.1;
  assert.ok(canOccupy(e.x,e.z,e.radius,...Array(10).fill(true)));
 }
 assert.ok(e.z<start-5);assert.ok(states.has('tell')&&states.has('rush')&&states.has('recover'));
 assert.equal(g.player.hp,startHp);
});
test('in-range attack damages the player; a KO resets the boss to 2,000 PV',()=>{
 const f=setup('lylu'),e=f.e(),g=f.api.game; f.p.z=-28.3;
 g.player.hp=8;g.player.shield=0;
 for(let i=0;i<240&&!f.lost();i++)f.update();
 assert.equal(f.lost(),1);assert.equal(f.won(),0);
 e.hp=802;
 f.api.reset();assert.ok(f.api.start());assert.equal(f.e().hp,2000);
});
test('changes up close-range attacks and makes the second half more urgent',()=>{
 const f=setup('ghju'),e=f.e(),g=f.api.game;
 f.p.x=e.x;f.p.z=e.z-4.8;
 e.strikes=1;e.hp=999;g.time=.7;f.update();
 assert.equal(e.bossMotion,'tell');assert.ok(e.leap);
 assert.ok(e.motionEnd-e.motionSince<.5);
 for(let i=0;i<30;i++)f.update();
 assert.equal(e.bossMotion,'leap');
});
