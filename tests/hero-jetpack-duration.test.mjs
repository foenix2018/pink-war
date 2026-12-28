import test from 'node:test';
import assert from 'node:assert/strict';
import {applySuitLoadout,freshNanoProfile,setRefugeSuitWorn} from '../dist/nano-forge.js';
import {jetpackDuration,tryJump,updateJetpack} from '../dist/locomotion.js';
import {outfitDetails} from '../dist/gallery-collection.js';
import {heroFlightFlags} from '../dist/hero-capabilities.js';

function equip(hero,level){
 const profile={...freshNanoProfile(),suitStage:6,equippedSuit:level};
 const game={nano:{profile,hero,campaign:true,level:18},player:{grounded:true}};
 applySuitLoadout(game);
 return game;
}

for(const hero of ['ghju','lylu']){
 for(const [level,seconds] of [[3,2],[4,2],[5,10],[6,10]]){
  test(hero+' · tenue '+level+' · autonomie, jauge et galerie',()=>{
   assert.ok(outfitDetails(level).capabilities.includes('NPS-03 · '+seconds+' s'));
   for(const hz of [30,60,120]){
    const {player}=equip(hero,level);
    assert.equal(jetpackDuration(player),seconds);
    assert.equal(tryJump(player,[],0),'ground');
    assert.equal(tryJump(player,[],.2),'double');
    assert.equal(heroFlightFlags(player).jetpackFuel,1);
    for(let i=1;i<seconds*hz;i++){
     assert.equal(updateJetpack(player,1/hz,true),true);
     if(i===seconds*hz/2)assert.ok(Math.abs(heroFlightFlags(player).jetpackFuel-.5)<1e-9);
    }
    assert.equal(updateJetpack(player,1/hz,true),false);
    assert.equal(heroFlightFlags(player).jetpackFuel,0);
    assert.equal(player.jetpackArmed,false);
   }
  });
 }
}
test('Retirer, changer et remettre la tenue réinitialise la durée de base',()=>{
 const game=equip('lylu',6);
 game.inHideout=true;
 setRefugeSuitWorn(game,false);assert.equal(game.player.jetpackEnabled,false);
 setRefugeSuitWorn(game,true);assert.equal(game.player.jetpackDuration,10);
 for(const level of [4,1,2,5]){
  game.nano.profile.equippedSuit=level;applySuitLoadout(game);
  assert.equal(game.player.jetpackEnabled,level>=3);
  assert.equal(game.player.jetpackDuration,level===5?10:level===4?2:0);
 }
});
test('Tenue 5 · relâcher coupe la poussée sans réarmement en vol',()=>{
 const {player}=equip('ghju',5);
 tryJump(player,[],0);tryJump(player,[],.2);
 assert.equal(updateJetpack(player,.05,true),true);
 assert.equal(updateJetpack(player,.05,false),false);
 assert.equal(updateJetpack(player,.05,true),false);
});
test('Le réservoir modifie une seule fois les 10 s de base',()=>{
 const game=equip('ghju',6);
 game.nano.profile.maintenance['jetpack:reservoir']={mark:2,condition:100};
 applySuitLoadout(game);applySuitLoadout(game);
 assert.equal(game.player.jetpackDuration,10.5);
});
