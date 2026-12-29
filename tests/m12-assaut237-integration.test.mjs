import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {buildCollisions,createTraversal,INTERACTIONS} from '../dist/m12-layout.js';
import {createM12Mission} from '../dist/m12-mission.js';
function setup(hero){
 const values=new Map(),storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
 const g=new ArenaGame(buildCollisions(),()=>.5,createTraversal(),hero);
 const stage=INTERACTIONS.findIndex(z=>z.id==='assaut');
 storage.setItem('pink-wars-m12-checkpoint-v1-'+hero,JSON.stringify({version:1,stage,done:INTERACTIONS.slice(0,stage).map(z=>z.id)}));
 const launched=[];
 const m=createM12Mission({game:g,characterId:hero,storage,hooks:{transport:r=>launched.push(r)}});
 m.start({resume:true});g.invulnerable=99999;
 return {g,m,launched};
}
const place=(g,x,z,elevation)=>Object.assign(g.player,{x,z,elevation,grounded:true,verticalSpeed:0});
function run(g,m,seconds){for(let i=0;i<Math.round(seconds*20);i++){g.step(.05,{});m.update();}}
test('Human groups land during the assault, stay human, and do not lock the relay',()=>{
 const {g,m,launched}=setup('ghju');
 m.update();assert.equal(launched.length,0);
 place(g,36,-39,16);m.update();assert.equal(launched.length,1);assert.equal(m.stageId,'assaut');assert.ok(m.resonance);
 run(g,m,6);
 const onboard=g.enemies.filter(e=>e.m12Airborne);
 assert.ok(onboard.length>=2&&onboard.every(e=>e.form==='trooper'&&!e.arrivalPending));
 const e=onboard[0],x=e.x,z=e.z,y=e.elevation;
 const before={kills:g.kills,score:g.score,nanos:g.nano,pickups:g.pickups.length};
 g.damageEnemy(e,1e6,{x,y:y+1,z},'limb',1,{x:x+.7,z,elevation:y,weapon:'laser'});
 m.update();
 assert.ok(!g.enemies.includes(e));assert.ok(m.neutralized(e.id));assert.equal(m.reinforcementStats().neutralized,1);
 assert.deepEqual({kills:g.kills,score:g.score,nanos:g.nano,pickups:g.pickups.length},before);
 const r=m.neutralized(e.id);assert.equal(r.collected,true);assert.equal(m.reinforcementStats().electronics,1);place(g,r.x,r.z,r.y);g.time+=.7;
 assert.equal(m.collectAirLoot(),false);
 g.enemies=g.enemies.filter(e=>e.m12Airborne);
 place(g,42,-39,16);m.update();m.update();assert.equal(m.stageId,'relais');assert.equal(m.resonance,false);
 place(g,87,-26,12);m.update();g.enemies=g.enemies.filter(e=>e.m12Airborne);
 run(g,m,15);
 assert.ok(launched.length>=2);
 assert.ok(launched.some(f=>f.stage==='relais'));
 place(g,89,-27,12);g.enemies=g.enemies.filter(e=>e.m12Airborne);assert.ok(m.interact());
 run(g,m,9);assert.equal(m.stageId,'extraction');assert.ok(m.done.includes('relais'));
 const n=launched.length;run(g,m,25);assert.equal(launched.length,n);assert.equal(m.reinforcements,null);
});
test('Checkpoint resets any in-flight transport and no new pressure appears before zone entry',()=>{
 const {g,m,launched}=setup('lylu');
 place(g,36,-39,16);m.update();assert.ok(m.reinforcements);
 m.restoreCheckpoint();m.update();assert.equal(m.reinforcements,null);assert.equal(m.reinforcementStats().mustered,0);assert.equal(launched.length,1);
});
