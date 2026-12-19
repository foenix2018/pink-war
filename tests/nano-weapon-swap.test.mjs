import {test} from 'node:test';
import assert from 'node:assert/strict';
import {nanoWeaponSwap,nanoSwapStage,NANO_SWAP_SOLID_AT,NANO_SWAP_END} from '../dist/nano-weapon-swap.js';
const g=()=>({missionLevel:1,state:'playing',weaponIndex:3,player:{hp:100},time:3.18,nanoWeaponSwap:{id:4,from:1,to:3,at:3}});
test('désintégration puis assemblage depuis les mains, avant la disponibilité du tir',()=>{
 assert.ok(nanoSwapStage(.035).from);
 assert.ok(nanoSwapStage(.045).beam===0);
 assert.ok(!nanoSwapStage(.17).from);
 assert.ok(nanoSwapStage(.17).beam>0);
 assert.ok(nanoSwapStage(.17).travel>0);
 assert.equal(nanoSwapStage(.17).visible,false);
 assert.equal(nanoSwapStage(.231).visible,true);
 assert.ok(NANO_SWAP_SOLID_AT<.25&&NANO_SWAP_END>.25);
});
test('le changement rapide n’utilise que la nouvelle paire et expire automatiquement',()=>{
 const game=g();
 assert.equal(nanoWeaponSwap(game)?.id,4);
 game.weaponIndex=2;assert.equal(nanoWeaponSwap(game),null);
 game.nanoWeaponSwap={id:5,from:3,to:2,at:game.time};assert.equal(nanoWeaponSwap(game)?.id,5);
 game.time+=NANO_SWAP_END+.001;assert.equal(nanoWeaponSwap(game),null);
});
test('aucun effet dans la planque, au niveau 13, ou sans compagnon disponible',()=>{
 for(const patch of [{missionLevel:13},{inHideout:true},{nanoEmitterUnavailable:true},{state:'over'},{player:{hp:0}}]){
  assert.equal(nanoWeaponSwap({...g(),...patch}),null);
 }
});
