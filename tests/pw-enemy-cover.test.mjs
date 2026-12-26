import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {npcCoverEligible,chooseLocalCover,mobileCoverOrder,robotFullyCovered} from '../dist/tactical-enemies.js';
import {segmentBox,footprintContains} from '../dist/world-collision.js';
import {createGuardSquad} from '../dist/campaign-guard-mind.js';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const wall={x:0,z:0,hx:2,hz:.35,height:2.6,kind:'wall'};
const threat={x:3,z:8,y:1.55,floor:0};
const entity=(form='trooper',id=9)=>({form,id,x:3,z:-2,elevation:0,grounded:true,awareness:'engaged',hp:100,maxHp:100,ranged:true,radius:form==='trooper'?.45:.8,speed:2.35,lastSeenAt:0,lastKnownX:3,lastKnownZ:8,lastKnownHeight:0,lastKnownEyeY:1.55});
const ctx=(extra={})=>({time:0,threat,seen:true,obstacles:[wall],allies:[],segmentBox,...extra});
test('new cover duty is selective; scripted/flying/heavy units keep their original role',()=>{
 for(const f of ['trooper','synth','stalker','seer','listener'])assert.ok(npcCoverEligible(entity(f)),f);
 for(const f of ['scuttler','probe','sentinel','bulwark','brute','se04','sp09','spectre'])assert.equal(npcCoverEligible(entity(f)),false,f);
 assert.equal(npcCoverEligible({...entity('trooper'),boss:true}),false);
 assert.equal(npcCoverEligible({...entity('synth'),defense:true}),false);
 assert.equal(npcCoverEligible({...entity('seer'),ranged:false}),false);
 assert.equal(npcCoverEligible(entity('synth',8)),false);
});
test('authored rotated collider and low cover are checked against actual hit volumes',()=>{
 const e=entity(),w={...wall,height:1.8,collisionYaw:.45};
 const c=chooseLocalCover(e,threat,[w],[],segmentBox);
 assert.ok(c);assert.ok(c.crouchAmount>.7);
 assert.ok(robotFullyCovered(e,c.hidden,c,threat,.065));
 assert.equal(footprintContains(w,c.hidden.x,c.hidden.z,e.radius),false);
 assert.equal(footprintContains(w,c.peek.x,c.peek.z,e.radius),false);
 for(const obstacle of [{...w,transparent:true},{...w,surface:'glass'},{...w,ballistic:false},{...w,walkableSurface:true},{...w,height:.45}]){
  assert.equal(chooseLocalCover(e,threat,[obstacle],[],segmentBox),null);
 }
});
test('blocked walkable floor and another NPC reservation cannot produce an impossible plan',()=>{
 const e=entity();
 assert.equal(chooseLocalCover({...e,worldCanWalk:(x,z)=>x>2},threat,[wall],[],segmentBox),null);
 const p={x:0,y:1.55,z:13,floor:0},walls=[{...wall,x:-5},{...wall,x:5}];
 const a={...e,x:-5,z:-3},b={...e,id:11,x:5,z:-3};
 const first=chooseLocalCover(a,p,walls,[],segmentBox);assert.ok(first);
 a.tactics={cover:first};const second=chooseLocalCover(b,p,walls,[a],segmentBox);assert.ok(second);
 assert.ok(Math.hypot(first.hidden.x-second.hidden.x,first.hidden.z-second.hidden.z)>2);
 assert.ok(Math.hypot(first.peek.x-second.peek.x,first.peek.z-second.peek.z)>2);
});
test('failed plan is rate-limited; hiding without sight never enables a shot; removed collider releases cover',()=>{
 const e=entity();e.suppressedUntil=1;
 const impossible={...e,worldCanWalk:()=>false,suppressedUntil:3};mobileCoverOrder(impossible,ctx({time:0}));mobileCoverOrder(impossible,ctx({time:1.2}));const deadline=impossible.tactics.nextPlan;
 for(let t=1.21;t<1.8;t+=.01)assert.equal(mobileCoverOrder(impossible,ctx({time:t})),null);
 assert.equal(impossible.tactics.nextPlan,deadline);
 e.suppressedUntil=3;mobileCoverOrder(e,ctx({time:0}));let o=mobileCoverOrder(e,ctx({time:1.2}));assert.equal(o?.state,'relocate');
 Object.assign(e,o.point);o=mobileCoverOrder(e,ctx({time:1.4,seen:false}));assert.equal(o?.state,'cover');assert.equal(o.canFire,false);
 o=mobileCoverOrder(e,ctx({time:5,seen:false}));assert.equal(o?.state,'peek');assert.equal(o.canFire,false);
 Object.assign(e,o.point);o=mobileCoverOrder(e,ctx({time:5.2,seen:false}));assert.equal(o.canFire,false);
 assert.equal(mobileCoverOrder(e,ctx({time:5.8,obstacles:[]})),null);assert.equal(e.tactics.cover,null);
});
function startEngine(form='trooper'){
 const game=new ArenaGame([wall],()=>.52);game.wave=form==='trooper'?2:3;game.spawned=form==='trooper'?3:1;game.toSpawn=1;game.spawnEnemy();
 const e=game.enemies[0];assert.equal(e.form,form);
 Object.assign(e,{id:9,x:3,z:-2,elevation:0,yaw:3.14,patrolAngle:0,awareness:'engaged',lastKnownX:3,lastKnownZ:8,lastSeenAt:0,lastKnownHeight:0,lastKnownEyeY:1.55,alertedUntil:10,attackTimer:.1});
 Object.assign(game.player,{x:3,z:8,elevation:0,hp:100});game.nextWave=Infinity;game.toSpawn=0;game.invulnerable=1e6;
 return {game,e};
}
for(const form of ['trooper','synth'])test('real ArenaGame '+form+' enters cover, exposes, fires, returns without clipping or hidden fire',()=>{
 const {game,e}=startEngine(form),states=new Set();let crouch=0,shots=0,cycles=0,last;
 for(let i=0;i<60*24;i++){
  game.step(1/60,{});
  let state=e.combatPose;states.add(state);
  if(e.coverCrouch>.3)crouch++;
  if(state==='cover'&&state!==last)cycles++;
  assert.equal(footprintContains(wall,e.x,e.z,e.radius-.001),false);
  for(const event of game.drainEvents())if(event.type==='enemy-shot'){
   shots++;assert.ok(!['cover','return','relocate'].includes(state));
   assert.equal(segmentBox({x:event.x,y:event.y,z:event.z},threat,wall),null);
  }
  last=state;
 }
 for(const s of ['cover','peek','relocate','return'])assert.ok(states.has(s),s);
 assert.ok(cycles>=2);assert.ok(crouch>60);assert.ok(shots>=2);
});
test('actual campaign GuardSquad used by chapter guards employs the same local cover controller',()=>{
 const game=new ArenaGame([wall],()=>.52);Object.assign(game.player,{x:3,z:8,elevation:0,hp:100});game.nextWave=Infinity;game.toSpawn=0;game.invulnerable=1e6;
 const squad=createGuardSquad(game,{open:p=>!footprintContains(wall,p.x,p.z,.33)});
 const guard=squad.soldier({kind:'impulsion',route:[]},{id:'test',x:3,y:0,z:-2,yaw:0},1);
 const states=new Set(),e=guard.entity;let shots=0;
 for(let i=0;i<24*60;i++){
  const visible=squad.sight({...guard.snapshot(),crouchBlend:e.coverCrouch},game.player,(a,b)=>game.blockedByShot(a,b),guard.alerted());
  const out=guard.step(1/60,{active:true,visible,player:game.player});
  if(out.pulse&&out.aimAt){
   const from={x:e.x,y:e.elevation+1.4-.5*e.coverCrouch,z:e.z},to=out.aimAt;
   const ok=!game.blockedByShot(from,to)&&guard.clearLane(from,to)&&squad.shoot(from,to,out);
   guard.fired(ok);if(ok){shots++;assert.ok(!['cover','return','relocate'].includes(e.tactics?.state));}
  }
  assert.equal(footprintContains(wall,e.x,e.z,.329),false);
  game.step(1/60,{});states.add(e.tactics?.state);
 }
 for(const s of ['cover','peek','relocate','return'])assert.ok(states.has(s),s);
 assert.ok(shots>=2);guard.rest();assert.equal(e.tactics,null);
});
test('N20 packed production engine carries exactly the selected cover behavior and keeps host player entry',()=>{
 const html=readFileSync(new URL('../dist/niveau20.html',import.meta.url),'utf8');
 const raw=html.match(/<script[^>]*id="pw-modules"[^>]*>(.*?)<\/script>/s)[1];
 const data=JSON.parse(gunzipSync(Buffer.from(JSON.parse(raw).__gzip__,'base64')));
 assert.match(data['game-logic.js'],/npcCoverEligible\(e\)\?mobileCoverOrder/);
 assert.match(data['tactical-enemies.js'],/export function mobileCoverOrder/);
 assert.match(data['v32-campaign-entry.mjs'],/hostImport\('m20-v32-player.mjs'\)/);
});
