import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {POSTE_C,POSTE_C_PROFILE,buildM11PosteC} from '../dist/m11-poste-c.js';
import {createTraversal,buildCollisions,OBJECTIVE_STATIONS} from '../dist/m11-layout.js';

test('post C has two real approaches, a continuous floor and a separate campaign console',()=>{
 const t=createTraversal(),c=buildCollisions();
 for(const x of [-.61,0,.61])for(const direction of [-1,1]){
  const game=new ArenaGame(c,()=>.5,t);
  Object.assign(game.player,{x:POSTE_C.x+x,z:POSTE_C.z-direction*2.9,elevation:POSTE_C.y,grounded:true});
  game.nextWave=Infinity;game.toSpawn=0;
  let frames=0;for(;frames<600&&direction*(game.player.z-POSTE_C.z)<2.9;frames++)
   game.step(1/60,{z:direction,yaw:0,moveYaw:0});
  assert.ok(frames<600,JSON.stringify({x,direction,player:game.player.z}));
  assert.ok(Math.abs(game.player.elevation-POSTE_C.y)<.04);
 }
 const civ=OBJECTIVE_STATIONS.find(o=>o.id==='civils');
 assert.deepEqual([civ.x,civ.y,civ.z],[-66.4,8,17]);
});
test('folded clerestory is asymmetric and materials stay clear of both doors',()=>{
 const boxes=[],rods=[],quads=[],signs=[];
 const {clearWidth,clearHeight,aisleWidth}=buildM11PosteC({box:(...a)=>boxes.push(a),rod:(...a)=>rods.push(a),quad:(...a)=>quads.push(a),trimSign:(...a)=>signs.push(a)},{low:true});
 assert.equal(POSTE_C_PROFILE.length,8);
 assert.equal(POSTE_C_PROFILE.reduce((p,n)=>p[1]>n[1]?p:n)[0],-.14);
 assert.ok(POSTE_C_PROFILE[0][1]!==POSTE_C_PROFILE.at(-1)[1]);
 assert.ok(clearWidth>2.2&&clearHeight>=2.19&&aisleWidth>1.75);
 assert.ok(quads.some(q=>q.at(-1)==='civicglass'));
 assert.equal(signs.length,1);
 assert.ok(signs[0][2][2]>POSTE_C.z+POSTE_C.halfDepth);
 assert.ok(boxes.every(([at,dim])=>Math.abs(at[0]-POSTE_C.x)-dim[0]/2>.78||
   at[1]+dim[1]/2<POSTE_C.y+.03 || at[1]-dim[1]/2>=POSTE_C.y+2.18));
 assert.ok(boxes.length+rods.length+quads.length<180);
});
