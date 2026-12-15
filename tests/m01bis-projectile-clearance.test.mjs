import test from 'node:test';
import assert from 'node:assert/strict';
import {m01bisShotCollider} from '../dist/m01bis-ballistics.js';
import {shotIntersection,segmentBox} from '../dist/world-collision.js';
import {fetchM01Model} from '../dist/m01bis-preload.js';
import {archiveGround} from '../dist/m01bis-world.js';
const crossing=(b,y,s=.2)=>[{x:b.x+s,y,z:b.z+2},{x:b.x+s,y,z:b.z-2}];
test('N1 steel barricades and Jersey blocks stop low shots, not shots over their tops',()=>{
 for(const [stage,x,z,hx,hz] of [[8,25.2,-44.75,.72,.44],[12,29.3,-82.5,.80,.41]]){
  const b=m01bisShotCollider({x,z,hx,hz,height:3.5},stage);
  assert.notEqual(shotIntersection(...crossing(b,.64),b),null);
  const a={x:x+.15,y:1.55,z:z+2},air={x:x+.15,y:3.40,z:z-5};
  assert.equal(shotIntersection(a,air,b),null);
  assert.notEqual(segmentBox({...a,y:.5},{...air,y:.5},b),null);
 }
});
test('N1 railing matches the altitude of the Archives ramp instead of an invisible 8 metre wall',()=>{
 const b=m01bisShotCollider({x:117,z:-76.25,hx:.16,hz:9.3,y:0,height:8},18);
 const z=-76.17,h=archiveGround(z);
 const through=y=>[{x:118.1,y:h+y,z},{x:114,y:h+y,z}];
 assert.equal(shotIntersection(...through(1.65),b),null);
 assert.notEqual(shotIntersection(...through(1.09),b),null);
 assert.equal(shotIntersection(...through(.79),b),null);
 assert.notEqual(segmentBox(...through(1.65),b),null);
});
test('open viaduct railing has precise bars, never an invisible volume above',()=>{
 const b=m01bisShotCollider({x:74.55,z:-89.9,hx:3.9,hz:.12,height:3.5},15);
 assert.equal(shotIntersection(...crossing(b,2),b),null);
 assert.notEqual(shotIntersection(...crossing(b,1.14),b),null);
});
test('transient N1 network failure retries once, permanent missing GLB stops fast',async()=>{
 const data=Buffer.alloc(24);data.write('glTF');const states=[];
 const result=await fetchM01Model('/s.glb',{wait:()=>{},fetcher:async(url,o)=>{
  states.push(o.cache);return states.length===1?new Response(null,{status:503}):new Response(data);
 }});
 assert.deepEqual(states,['default','reload']);assert.equal(result.byteLength,24);
 let attempts=0;await assert.rejects(fetchM01Model('/404.glb',{wait:()=>{},fetcher:async()=>{attempts++;return new Response(null,{status:404})}}),/404/);assert.equal(attempts,1);
});
test('the real projectile solver hits an airborne N1 drone above the viaduct railing',async()=>{
 const {ArenaGame}=await import('../dist/game-logic.js');
 const {CampaignLevel1}=await import('../dist/campaign-level1.js');
 const b=m01bisShotCollider({x:74.55,z:-89.9,hx:3.9,hz:.12,height:3.5},15);
 const g=new ArenaGame([b],()=>.5,{routes:[],lifts:[],height:()=>0,surfaces:()=>[]},'lylu'),campaign=new CampaignLevel1([b],()=>.5,'lylu'),x=b.x+.17;
 g.nextWave=Infinity;g.toSpawn=0;g.player.worldBounds={min:-150,max:150};
 Object.assign(g.player,{x,z:b.z+1.15,elevation:0});
 g.ownedWeapons.add(0);g.selectWeapon(0);g.cooldown=0;
 const e=campaign.makeEnemy('probe',{x,z:b.z-2.95,id:0,yaw:0});
 e.elevation=3.0;e.homeHeight=0;g.enemies.push(e);const hp=e.hp;
 const start={x,y:1.55,z:g.player.z};
 assert.ok(g.shoot(start,{x:0,y:e.elevation+.55-start.y,z:e.z-start.z}));
 for(let i=0;i<5;i++)ArenaGame.prototype.step.call(g,.013,{});
 assert.ok(e.hp<hp,'airborne target took damage instead of the railing');
 assert.ok(g.drainEvents().some(e=>e.type==='hit'));
});
