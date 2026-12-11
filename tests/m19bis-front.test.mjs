import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {CITADEL,END,COLLISIONS,createTraversal,height} from '../dist/m19bis-layout.js';
import {FRONT_PATH,BUNKERS,FRONT_EXIT,isNearFrontExit} from '../dist/m19bis-front-plan.js';
function walkGame(start,points){
 const game=new ArenaGame(COLLISIONS.map(b=>({...b})),()=>.5,createTraversal());
 game.state='playing';game.mode='campaign';game.nextWave=Infinity;game.spawnTimer=Infinity;
 Object.assign(game.player,{x:start[0],z:start[1],elevation:height(...start),grounded:true});
 for(const [x,z] of points){
  for(let i=0;i<630;i++){
   const dx=x-game.player.x,dz=z-game.player.z,d=Math.hypot(dx,dz);if(d<.36)break;
   const yaw=Math.atan2(-dx,-dz);
   game.step(1/50,{x:0,z:-Math.min(1,d*3),yaw,moveYaw:yaw,sprint:false});
  }
  assert.ok(Math.hypot(x-game.player.x,z-game.player.z)<.38,'could not walk to '+[x,z]+' from '+[game.player.x,game.player.z]);
  assert.ok(Math.abs(game.player.elevation-height(game.player.x,game.player.z))<.30,'lost ground at '+[x,z]);
 }
 return game;
}
test('real game physics connects the Zone 01 post to the exit via a depressed trench without jumping',()=>{
 const game=walkGame([END.x,END.z],FRONT_PATH);
 assert.ok(isNearFrontExit(game.player));
 assert.ok(height(11,-115)-height(4,-115)>2.0);
 assert.ok(height(-11,-127)-height(-4,-127)>1.5);
 assert.ok(FRONT_EXIT.z>CITADEL.z);
});
for(const b of BUNKERS)test(b.id+' has a walkable door, usable interior and a solid rear wall',()=>{
 const g=walkGame([b.x<0?1:4,b.x<0?-100:-115],[[b.x<0?-7:8,b.z+b.hd+4],[b.x,b.z+b.hd+3.0],[b.x,b.z+1],[b.x,b.z-1.6]]);
 for(let i=0;i<160;i++)g.step(1/50,{x:0,z:-1,yaw:0,moveYaw:0});
 assert.ok(g.player.z>b.z-b.hd,'player passed through the back wall');
 assert.ok(Math.abs(g.player.elevation-height(g.player.x,g.player.z))<.24);
});

test('both approach routes cross the reconnaissance gantry into the trench with no jump',()=>{
 const starts=[[-7,-72],[1,-74]];
 for(const start of starts){
  const g=walkGame(start,[[1,-86],[1,-91],[1,-94],[1,-100]]);
  assert.ok(g.player.z<-99.6);
 }
 assert.equal(COLLISIONS.filter(b=>b.id?.startsWith('recon-jamb-')).length,2);
 for(const side of [-1,1]){
  const x=END.x+side*4.08,z=END.z,y=height(x,z)+1;
  const g=new ArenaGame(COLLISIONS,()=>.5,createTraversal());
  assert.ok(g.blocked({x,y,z:z+3},{x,y,z:z-3}),'jamb must not be ghost geometry');
 }
});
