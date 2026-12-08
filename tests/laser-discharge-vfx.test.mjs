import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.core.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {enemyDischargeKind} from '../dist/enemy-discharge.js';
import {createCampaignCombatEffects} from '../dist/campaign-combat-effects.js';
import {createLaserFX,LASER_TRAILS} from '../dist/laser-fx.js';
import {playEnemyEvent,stopEnemyShots,setLaserAudioEnabled} from '../dist/laser-sound.js';
import {audioMock} from './audio-mock.mjs';
function realDischarges(form){
  const game=new ArenaGame([],()=>.5);game.wave=9;game.nextWave=99;game.player.x=0;game.player.z=0;
  game.player.hp=900;
  // This fixture places the actual enemy at its usual engagement distance.
  game.enemies=[{id:11,x:0,z:-17,elevation:0,hp:1000,form,speed:0,radius:.8,ranged:true,aimHeight:1.35,
    yaw:Math.PI,attackTimer:0,stunnedUntil:0,awareness:'engaged',fireAllowedAt:0}];
  const shots=[];
  for(let i=0;i<60;i++){
    game.step(1/60,{});
    for(const event of game.drainEvents().filter(e=>e.type==='enemy-shot')){
      const b=game.bullets.find(b=>b.id===event.bulletId);
      assert.ok(b,'discharge emitted for a real flying bolt');
      assert.equal(b.discharge,event.discharge);
      shots.push({b:{...b},event,time:game.time,speed:Math.hypot(b.vx,b.vy,b.vz)});
    }
  }
  assert.ok(shots.length>0,form);
  return shots;
}
test('real enemy muzzle events, cadence and flight distinguish a sentry burst, precision shot and heavy plasma',()=>{
 const burst=realDischarges('se04'),rail=realDischarges('listener'),heavy=realDischarges('bulwark');
 assert.equal(burst[0].event.discharge,'burst');
 assert.equal(rail[0].event.discharge,'rail');
 assert.equal(heavy[0].event.discharge,'heavy');
 assert.equal(burst[0].event.weapon,'r9');
 assert.ok(burst.length>=3);
 assert.ok(burst[1].time-burst[0].time>=.13&&burst[1].time-burst[0].time<=.17);
 assert.ok(rail[0].speed>burst[0].speed&&burst[0].speed>heavy[0].speed);
 assert.equal(rail[0].b.damage,heavy[0].b.damage,'flight speed does not alter damage');
 assert.equal(enemyDischargeKind('se04','nova'),'heavy');
});
test('a live rail streak is longer than a short automatic pulse; both read the actual bolt front',()=>{
 const scene=new T.Scene(),fx=createLaserFX(T,scene),core=scene.getObjectByName('Laser / cœur blanc');
 for(const [id,kind] of ['burst','rail'].entries()){
   fx.shot({type:'enemy-shot',x:0,y:1.3,z:id,bulletId:id,discharge:kind});
 }
 fx.update([{id:0,x:12,y:1.3,z:0,hostile:true,discharge:'burst'},{id:1,x:12,y:1.3,z:1,hostile:true,discharge:'rail'}],.016);
 const matrix=new T.Matrix4(),center=new T.Vector3(),sc=new T.Vector3(),q=new T.Quaternion(),lengths=[];
 for(let i=0;i<2;i++){core.getMatrixAt(i,matrix);matrix.decompose(center,q,sc);lengths.push(sc.y);assert.ok(Math.abs(center.x+sc.y*.5-12)<1e-5);}
 assert.ok(lengths[1]>lengths[0]*3);
 assert.ok(LASER_TRAILS.thorn.length>LASER_TRAILS.bloom.length*3);
 assert.equal(fx.stats().hostileTrails,2);fx.dispose();
});
test('a real wall hit within one tick retains the light briefly without shining past cover',()=>{
 const game=new ArenaGame([{x:0,z:-2,hx:2,hz:.10,height:4}],()=>.5);
 game.nextWave=99;game.player.x=0;game.player.z=0;
 assert.ok(game.shoot({x:0,y:1.3,z:0},{x:0,y:0,z:-1},1));
 const scene=new T.Scene(),fx=createCampaignCombatEffects(T,scene);
 for(const e of game.drainEvents())fx.event(e);
 game.step(.05,{});
 const hit=game.drainEvents().find(e=>e.type==='impact');assert.ok(hit);assert.equal(game.bullets.length,0);
 fx.event(hit);fx.update(game,.016,new T.PerspectiveCamera());
 const core=scene.getObjectByName('Laser / cœur blanc'),m=new T.Matrix4(),q=new T.Quaternion(),center=new T.Vector3(),scale=new T.Vector3();
 core.getMatrixAt(0,m);m.decompose(center,q,scale);
 assert.equal(core.count,1);assert.ok(Math.abs(center.z-scale.y*.5-hit.z)<1e-5);
 fx.update(game,.1,new T.PerspectiveCamera());assert.equal(core.count,0);
 fx.dispose();
});
test('a dense crossfire stays in the same fixed pool, does not render arm cannon balls twice, and resets cleanly',()=>{
 const scene=new T.Scene(),fx=createLaserFX(T,scene);
 const bullets=Array.from({length:200},(_,i)=>({id:i,x:2,y:1.3,z:i,originX:0,originY:1.3,originZ:i,hostile:i%2===0,weapon:i===0?'arc':'r9'}));
 fx.update(bullets,.016);
 const {trails,hostileTrails,capacity,lightCount}=fx.stats();
 assert.equal(trails,capacity);assert.ok(hostileTrails>0&&hostileTrails<trails);assert.equal(lightCount,3);
 fx.reset();fx.update([bullets[0]],.016);assert.equal(fx.stats().trails,0);
 assert.equal(fx.stats().groundGlows,0);fx.dispose();
});
test('the actual discharge event selects its attack sound; no sound on aim or when muted',()=>{
 const [burst]=realDischarges('se04'),[rail]=realDischarges('listener');
 const mock=audioMock(),game={player:{x:0,z:0},blocked:()=>true};
 const played=(e,pitch)=>{
   const i=mock.nodes.length;assert.equal(playEnemyEvent(mock.ctx,e,{game}),true);
   assert.ok(mock.nodes.slice(i).some(n=>n.kind==='oscillator'&&n.frequency.automation.some(a=>a.value===pitch)));
   assert.ok(mock.nodes.slice(i).some(n=>n.kind==='filter'&&n.frequency.value===780));
   stopEnemyShots(mock.ctx);
 };
 played(burst.event,1350);played(rail.event,2480);
 assert.equal(playEnemyEvent(mock.ctx,{...rail.event,type:'targeting'},{game}),false);
 setLaserAudioEnabled(mock.ctx,false);assert.equal(playEnemyEvent(mock.ctx,rail.event,{game}),false);
});

test('colored enemy or ally impacts render their colored corona and fade without breaking the frame',()=>{
 const scene=new T.Scene(),fx=createLaserFX(T,scene);
 for(const event of [
   {hostile:true,form:'se04',discharge:'burst',weapon:'r9',expected:0xff5d42},
   {hostile:false,discharge:'support',weapon:'r9',expected:0x50e1ff},
   {hostile:false,weapon:'r9',color:0x5daaff,expected:0x5daaff}
 ]){
  fx.reset();
  fx.impact({...event,x:3,y:1.55,z:0,normal:{x:-1,y:0,z:0},surface:'metal'});
  fx.update([],.016);
  assert.equal(fx.stats().impactGlows,1);
  const mark=scene.getObjectByName('Laser / point d impact lumineux coloré sur surface'),actual=new T.Color();
  mark.getColorAt(0,actual);
  const expected=new T.Color(event.expected).multiplyScalar(.9*(1-.016/.42));
  assert.ok(Math.max(Math.abs(actual.r-expected.r),Math.abs(actual.g-expected.g),Math.abs(actual.b-expected.b))<1e-6);
  for(let i=0;i<5;i++)fx.update([],.1);
  assert.equal(fx.stats().impactGlows,0);
 }
 fx.dispose();
});
