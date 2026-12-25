import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {COLLISIONS,createTraversal,height} from '../dist/m19bis-layout.js';
import {BUNKERS,FRONT_PATH} from '../dist/m19bis-front-plan.js';
import {createFrontCombat} from '../dist/m19bis-front-combat.js';
const setup=()=>{
 const g=new ArenaGame(COLLISIONS,()=>.5,createTraversal());
 g.configureWeaponAccess({mode:'campaign',level:19});g.nano.placed=true;g.nextWave=Infinity;g.spawnTimer=Infinity;
 const c=createFrontCombat();g.campaignPropTarget=c.hitbox;g.onCampaignPropImpact=x=>c.impact(x,g);
 return {c,g};
};
const place=(g,x,z)=>Object.assign(g.player,{x,z,elevation:height(x,z),hp:100,grounded:true});
const step=(g,c,count=1)=>{for(let i=0;i<count;i++){c.tick(g,true);g.step(.025,{x:0,z:0});}};
function sight(g,u,list){
 return list.find(([x,z])=>!g.blocked({x,y:height(x,z)+1.67,z},u.aim));
}
test('all four hostile units can be neutralized by actual swept player shots from real terrain',()=>{
 const {g,c}=setup();
 g.time=1;
 for(const u of c.snapshot().units){
  assert.ok(sight(g,u,FRONT_PATH),'missing exposure from path for '+u.id);
  const close=Array.from({length:9},(_,i)=>[-16+i*4]).flatMap(x=>Array.from({length:22},(_,j)=>[x,-98-j*2]));
  for(let n=0;n<12&&c.snapshot().units.find(p=>p.id===u.id).hp;n++){
   c.tick(g,true);const q=c.snapshot().units.find(p=>p.id===u.id);
   const v=sight(g,q,[...FRONT_PATH,...close]);assert.ok(v,u.id);
   place(g,...v);g.cooldown=0;g.refillWeapon();
   const origin={x:g.player.x,y:g.player.elevation+1.67,z:g.player.z};
   assert.equal(g.shoot(origin,{x:q.aim.x-origin.x,y:q.aim.y-origin.y,z:q.aim.z-origin.z}),true);
   step(g,c,22);
  }
  assert.equal(c.snapshot().units.find(p=>p.id===u.id).hp,0,u.id);
 }
 assert.equal(c.remaining(),0);assert.ok(c.snapshot().neutralized);
 const drops=g.drainEvents().filter(e=>e.type==='nano-drop');
 assert.equal(drops.length,4,'each authored enemy emits one drop');
 assert.deepEqual(drops.map(d=>d.form),['probe','probe','sentinel','sentinel']);
});
test('bunkers stop both detection and projectiles; a missed player shot does not advance the count',()=>{
 const {c,g}=setup(),b=BUNKERS[0];
 place(g,b.x,b.z);g.time=1;
 step(g,c,170);
 assert.equal(g.player.hp,100);assert.equal(c.snapshot().shots,0);
 const y=g.player.elevation+1.67;
 assert.equal(g.shoot({x:b.x,y,z:b.z},{x:0,y:.23,z:-1}),true);
 step(g,c,36);assert.equal(c.remaining(),4);
 const events=g.drainEvents();assert.ok(events.some(e=>e.type==='impact'&&e.surface==='concrete'));
});
test('warns before exposing the player to real hostile pulses, and resets cleanly',()=>{
 const {c,g}=setup();g.time=2;
 place(g,0,-103);c.tick(g,true);
 assert.ok(c.snapshot().units.some(u=>u.at!==null));
 assert.equal(c.snapshot().shots,0);
 step(g,c,220);
 assert.ok(c.snapshot().shots>0);
 // Tenue 3 obligatoire au largage : son bouclier peut encaisser les premières impulsions.
 assert.ok(g.player.hp<100||g.player.shield<g.shieldCapacity||g.player.shieldHitAt>0,'les impulsions portent');
 c.reset(true);assert.equal(c.remaining(),0);
 c.reset();assert.equal(c.remaining(),4);assert.equal(c.snapshot().shots,0);
});
