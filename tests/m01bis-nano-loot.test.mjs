import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createGeneratorDefense,createArchivesDefense,createFieldEncounter,createCerbereEncounter} from '../dist/m01bis-defense-play.js';
import {createM01NanoLoot} from '../dist/m01bis-nano-loot.js';
import {createNanoForgeFX} from '../dist/nano-forge-fx.js';
import {configureNanoForge,readNanoProfile} from '../dist/nano-forge.js';
import {canOccupy} from '../dist/m01bis-world.js';
const getStore=()=>{const map=new Map();return{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};};
const init=(g,storage,allowCreator=false)=>{g.mode='campaign';g.missionLevel=1;g.nano=null;configureNanoForge(g,{storage,allowCreator});return g;};
const p={x:-3,z:-22,yaw:0};
const aim=()=>({origin:{x:p.x,y:1.6,z:p.z},direction:{x:0,y:0,z:-1}});
const floor=()=>0,ok=()=>true;
const point=d=>({x:d.x,z:d.z,elevation:d.y});
const kill=(g,e)=>g.damageEnemy(e,e.hp*10,{x:e.x,y:(e.elevation||0)+1,z:e.z});
const step=(api,t)=>{api.game.time=t;api.update(p,.016,false,aim);};

test('a real Caserne kill becomes visible grounded loot and remains collectable when combat returns to idle',()=>{
 const loot=createM01NanoLoot(),storage=getStore(),scene=new T.Scene(),camera=new T.PerspectiveCamera();
 const battle=createGeneratorDefense({T,hero:'ghju',scene,official:true,onNanoDrop:(g,e)=>loot.spawn(g,e,floor,(x,z)=>canOccupy(x,z,.12))});
 init(battle.game,storage);battle.start();step(battle,3.2);
 assert.ok(battle.game.enemies.length&&battle.game.enemies.every(e=>e.arrivalPending||e.awareness),'chaque machine passe par un portail ou patrouille hors de vue');
 for(const t of [3.3,6.1,7.2])step(battle,t);
 const enemy=battle.game.enemies.find(e=>!e.arrivalPending);kill(battle.game,enemy);kill(battle.game,enemy);
 assert.deepEqual(loot.stats(),{drops:1,claimed:0});
 assert.equal(battle.game.nano.drops.length,0);
 const d=loot.visual(p).nano.drops[0];assert.equal(d.y,0);assert.equal(d.landed,true);
 const fx=createNanoForgeFX(T,{scene,camera,workshopAvailable:false});fx.update(loot.visual(p),.016);
 assert.equal(fx.stats().shards,1);assert.equal(readNanoProfile('ghju',storage).balance,d.value);
 const idle=init(new ArenaGame([],()=>.5,null,'ghju'),storage);
 assert.equal(loot.update(idle,point(d),.1,ok),null,'salvage is visible before point-blank pickup');
 assert.equal(loot.update(idle,{...point(d),elevation:2},.6,ok),null,'no pickup across floors');
 assert.equal(loot.update(idle,point(d),.1,()=>false),null,'no pickup through a wall');
 const collected=loot.update(idle,point(d),.13,ok);
 assert.equal(collected.type,'nano-gathered');assert.equal(readNanoProfile('ghju',storage).balance,d.value);
 assert.equal(readNanoProfile('lylu',storage).balance,0);
 assert.equal(loot.update(idle,point(d),.016,ok),null);
 assert.equal(loot.bind(battle.game).profile.balance,d.value,'an old fight cannot restore a stale balance');
 fx.update(loot.visual(p),.016);assert.equal(fx.stats().shards,0);fx.dispose();
});

test('retry and resume keep boss, patrol, archive exit and ground-drop identities distinct, without duplicate currency',()=>{
 const scene=new T.Scene(),store=getStore(),loot=createM01NanoLoot(),keys=[];
 const opts={T,hero:'ghju',scene,official:true,onNanoDrop:(g,e)=>{keys.push(e.m01NanoKey);return loot.spawn(g,e,floor,ok);}};
 const archive=createArchivesDefense(opts),field=createFieldEncounter(8,opts),boss=createCerbereEncounter(opts);
 for(const api of [archive,field,boss])init(api.game,store);
 archive.resumeExit();field.start();step(field,.02);boss.start();
 for(const api of [archive,field])kill(api.game,api.game.enemies[0]);
 assert.equal(boss.game.enemies[0].m01NanoKey,'cerbere');
 assert.deepEqual(keys,['sortie:0','avenue-round:0']);
 const initial=loot.visual(p).nano.drops.slice();
 loot.update(archive.game,point(initial[0]),1,ok);
 const persisted=JSON.parse(JSON.stringify(loot.save()));
 const resumed=createM01NanoLoot();resumed.restore(persisted);assert.deepEqual(resumed.stats(),{drops:1,claimed:1});
 const retry=createArchivesDefense({...opts,onNanoDrop:(g,e)=>resumed.spawn(g,e,floor,ok)});init(retry.game,store);
 retry.resumeExit();kill(retry.game,retry.game.enemies[0]);assert.deepEqual(resumed.stats(),{drops:1,claimed:1});
 const leftover=resumed.visual(p).nano.drops[0];resumed.update(retry.game,point(leftover),.4,ok);
 assert.equal(readNanoProfile('ghju',store).balance,initial.reduce((sum,d)=>sum+d.value,0));
});

test('corrupt or duplicate checkpoint loot is rejected; drops relocate away from blocking decor',()=>{
 const loot=createM01NanoLoot(),storage=getStore(),g=init(new ArenaGame([],()=>.5,null,'ghju'),storage);
 const e={m01NanoKey:'field-8:0',x:0,z:0,form:'synth'};
 const d=loot.spawn(g,e,floor,(x,z)=>Math.hypot(x,z)>1.3);assert.ok(Math.hypot(d.x,d.z)>1.3&&Math.hypot(d.x,d.z)<=1.51);
 assert.equal(loot.spawn(g,e,floor,ok),null);
 loot.restore({claimed:['bad key',null],drops:[{key:'invalid',x:0,y:0,z:0,value:Infinity,remaining:3}]});
 assert.deepEqual(loot.stats(),{drops:1,claimed:0});
});

test('creator play secures dropped material but never writes its experimental suit',()=>{
 const store=getStore(),loot=createM01NanoLoot(),g=new ArenaGame([],()=>.5,null,'lylu');
 const previousLocation=Object.getOwnPropertyDescriptor(globalThis,'location');
 Object.defineProperty(globalThis,'location',{configurable:true,value:{search:'?creator=play&suit=6'}});
 try{store.setItem('pink-wars-mode-createur','1');init(g,store,true);}
 finally{if(previousLocation)Object.defineProperty(globalThis,'location',previousLocation);else delete globalThis.location;}
 assert.equal(g.nano.creator,true);assert.equal(g.nano.profile.equippedSuit,6);
 const d=loot.spawn(g,{m01NanoKey:'nid:2',x:-3,z:-22,form:'synth'},floor,ok);
 loot.update(g,point(d),.1,ok);assert.equal(readNanoProfile('lylu',store).balance,d.value);
 loot.update(g,point(d),.82,ok);
 const saved=readNanoProfile('lylu',store);assert.equal(saved.balance,d.value);assert.equal(saved.equippedSuit,1);
 assert.deepEqual(saved.discovered,[]);
});

test('the first-level wallet and checkpoint identity prevent double payment across a stale save',()=>{
 const store=getStore(),a=createM01NanoLoot(),g=init(new ArenaGame([],()=>.5,null,'ghju'),store);
 const before=a.save(),e={m01NanoKey:'nid:2',x:-3,z:-22,form:'synth'};
 const d=a.spawn(g,e,()=>NaN,()=>false);
 assert.equal(readNanoProfile('ghju',store).balance,d.value);assert.equal(a.stats().drops,0);
 const b=createM01NanoLoot();b.restore(before);
 const resumed=init(new ArenaGame([],()=>.5,null,'ghju'),store);
 assert.equal(b.spawn(resumed,e,floor,ok),null);
 assert.equal(readNanoProfile('ghju',store).balance,d.value);
});
test('uncollected debris from an older checkpoint still pays once without revisiting it',()=>{
 const store=getStore(),a=createM01NanoLoot(),g=init(new ArenaGame([],()=>.5,null,'ghju'),store);
 a.restore({run:'old-mission',drops:[{key:'nid:2',x:-3,y:0,z:-22,value:11,remaining:100}]});
 assert.equal(a.update(g,{x:9,z:9,elevation:0},.016,ok).type,'nano-secured');
 assert.equal(a.stats().drops,1);
 assert.equal(a.update(g,{x:9,z:9,elevation:0},.016,ok),null);
 assert.equal(readNanoProfile('ghju',store).balance,11);
});
