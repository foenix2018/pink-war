import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {ARC} from '../dist/arc-logic.js';
import {bindM02bisArc} from '../dist/m02bis-arc.js';
import {createMarketEncounter} from '../dist/m02bis-market-play.js';
import {NANO_STORAGE_PREFIX,freshNanoProfile} from '../dist/nano-forge.js';
import {rehearseM02bisLaunch} from '../dist/m02bis-handoff.js';

test('Energy capability uses canonical timing and damage and refuses when grappled, outside encounter or in pause',()=>{
 const p={x:0,z:91,y:0,yaw:0},e=createMarketEncounter({T,hero:'ghju',scene:new T.Scene(),stage:()=>8});
 const game=e.game;let unlocked=false,tether=null,paused=false;
 const arc=bindM02bisArc(game,{enabled:()=>unlocked&&!paused&&e.activeAt(p),tether:()=>tether});
 const aim={eye:{x:0,y:1.55,z:91},forward:{x:0,y:0,z:-1},origin:{x:-.3,y:1.38,z:90.45}};
 assert.equal(game.triggerArc(aim),false);
 unlocked=true;tether={phase:'hold'};assert.equal(game.triggerArc(aim),false);
 tether=null;const step=(n)=>{for(let i=0;i<n;i++)e.update(p,1/60,false,()=>({origin:aim.eye,direction:aim.forward}));};
 step(1);game.arcAim=aim;game.player.shieldDeployed=true;
 assert.ok(game.triggerArc());assert.equal(game.player.shieldDeployed,false);
 step(25);assert.equal(game.arc.phase,'charge');assert.equal(game.arc.shots,0);
 step(4);assert.equal(game.arc.phase,'recover');assert.equal(game.arc.shots,1);
 assert.equal(game.bullets.find(b=>b.weapon==='arc').damage,ARC.damage);
 assert.ok(Math.abs(game.arc.readyAt-game.arc.firedAt-ARC.cooldown)<1e-12);
 assert.equal(game.triggerArc(),false);
 step(130);assert.equal(game.bullets.some(b=>b.weapon==='arc'),false);
 step(130);assert.ok(game.triggerArc());
 paused=true;arc.sync();assert.equal(game.arc.phase,'idle');assert.equal(game.arc.shots,1);
 step(40);paused=false;p.x=16;assert.ok(e.activeAt(p),'le combat suit le joueur dans le couloir');p.z=40;assert.ok(!e.activeAt(p));assert.equal(game.triggerArc(),false);assert.equal(game.arc.shots,1);
});

test('The genuinely equipped Ultimate Carbon is exercised in a detached launch, without touching saved data',()=>{
 const hero='lylu',raw=JSON.stringify({...freshNanoProfile(),suitStage:6,equippedSuit:6,discovered:['tenue-2','tenue-3','tenue-4','tenue-5','tenue-6']});
 const input={getItem:k=>k===NANO_STORAGE_PREFIX+hero?raw:null,setItem(){throw Error('real write');},removeItem(){throw Error('real deletion');}};
 const game=new ArenaGame([],Math.random,null,hero);
 const plan=rehearseM02bisLaunch(game,{hero,source:input});
 assert.equal(plan.mobility.arc,true);assert.equal(plan.disposition,'ready-to-rehearse');
 game.hideoutPreparationChecked=true;
 bindM02bisArc(game,{enabled:()=>plan.mobility.arc});
 game.arcAim={xr:true,eye:{x:0,y:1.3,z:0},origin:{x:-.3,y:1.3,z:-.52},forward:{x:0,y:0,z:-1}};
 assert.ok(game.triggerArc());assert.equal(game.arc.lowered,false);
 for(let i=0;i<30;i++)game.step(1/60);
 assert.equal(game.arc.shots,1);assert.ok(game.bullets.some(b=>b.weapon==='arc'));assert.equal(input.getItem(NANO_STORAGE_PREFIX+hero),raw);
});
