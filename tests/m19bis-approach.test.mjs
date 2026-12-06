import test from 'node:test';
import assert from 'node:assert/strict';
import {START,END,ROUTES,COLLISIONS,GRID,SEQUENCE,height,surface,createTraversal,isNearEnd} from '../dist/m19bis-layout.js';
import {ArenaGame} from '../dist/game-logic.js';

test('new terrain descends from the viewpoint and presents two traversable routes',()=>{
 assert.equal(SEQUENCE.length,10);
 assert.ok(height(START.x,START.z)-height(END.x,END.z)>8);
 for(const r of ROUTES){
  const game=new ArenaGame(COLLISIONS.map(b=>({...b})),()=>.5,createTraversal());
  game.mode='campaign';game.state='playing';game.nextWave=Infinity;game.spawnTimer=Infinity;
  Object.assign(game.player,{...START,elevation:height(START.x,START.z),grounded:true});
  for(const [x,z] of r.points){
   for(let i=0;i<600;i++){
    const dx=x-game.player.x,dz=z-game.player.z,d=Math.hypot(dx,dz);if(d<.58)break;
    const yaw=Math.atan2(-dx,-dz);
    game.step(1/45,{x:0,z:-Math.min(1,d*2.7),yaw,moveYaw:yaw,sprint:false});
   }
   assert.ok(Math.hypot(x-game.player.x,z-game.player.z)<.60,r.id+' '+[x,z]);
   assert.ok(Math.abs(game.player.elevation-height(game.player.x,game.player.z))<.28);
  }
  assert.ok(isNearEnd(game.player));
 }
});
test('surface, visual grid and local collision use the same heightfield',()=>{
 const t=createTraversal();for(let z=-90;z<24;z+=3.8)for(let x=-28;x<28;x+=5.6){
  const [s]=t.surfaces(x,z);assert.equal(s.height,height(x,z));assert.equal(s.surface,surface(x,z));
  const h=t.traceGround({x,y:s.height+1,z},{x,y:s.height-1,z});assert.ok(h!==null&&Number.isFinite(s.height));
 }
 assert.equal(GRID.step,2);
});
