import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {ArenaGame} from '../dist/game-logic.js';
import {PLAYER_SPEEDS,playerTravelSpeed,travelScale,autoCoverCrouch,TOUCH_SPEED_MULTIPLIER,GAMEPAD_SPEED_MULTIPLIER} from '../dist/locomotion.js';
import {findPlayerMantle} from '../dist/player-mantle.js';
import {findPlayerCover,COVER_MIN_HEIGHT} from '../dist/player-cover.js';

const src=n=>fs.readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');

test('une seule règle de vitesse : marche, course, accroupi, stick analogique, VR, tactile et manette',()=>{
  assert.equal(playerTravelSpeed({}),PLAYER_SPEEDS.walk);
  assert.equal(playerTravelSpeed({sprint:true}),PLAYER_SPEEDS.sprint);
  assert.equal(playerTravelSpeed({crouched:true,sprint:true}),PLAYER_SPEEDS.crouch);
  assert.ok(playerTravelSpeed({runBlend:.5})>PLAYER_SPEEDS.walk&&playerTravelSpeed({runBlend:.5})<PLAYER_SPEEDS.sprint);
  assert.equal(playerTravelSpeed({xr:{runBlend:0,sprintGrip:true,aim:false}}),PLAYER_SPEEDS.sprint);
  assert.equal(playerTravelSpeed({xr:{runBlend:1,sprintGrip:false,aim:true}}),PLAYER_SPEEDS.walk,'viser ralentit en VR');
  assert.equal(travelScale({}),1);
  assert.equal(travelScale({touch:true}),TOUCH_SPEED_MULTIPLIER);
  assert.equal(travelScale({gamepad:true}),GAMEPAD_SPEED_MULTIPLIER);
  assert.equal(travelScale({touch:true,gamepad:true}),TOUCH_SPEED_MULTIPLIER);
});

test('l\'arène court exactement à la vitesse de la règle commune (clavier et tactile)',()=>{
  for(const [name,input,expected] of [['clavier',{z:-1,sprint:true},PLAYER_SPEEDS.sprint],['tactile',{z:-1,sprint:true,touchMoving:true},PLAYER_SPEEDS.sprint*TOUCH_SPEED_MULTIPLIER],['marche',{z:-1},PLAYER_SPEEDS.walk]]){
    const g=new ArenaGame([],()=>.5);g.nextWave=Infinity;g.toSpawn=0;Object.assign(g.player,{x:0,z:0,yaw:0});
    for(let i=0;i<240;i++)g.step(1/60,input);
    const v=Math.hypot(g.planarVelocity.x,g.planarVelocity.z);
    assert.ok(Math.abs(v-expected)<expected*.04,name+' : '+v.toFixed(2)+' / '+expected.toFixed(2));
  }
});

test('les niveaux 1 et 2 n\'ont plus leurs propres vitesses : ils appellent la règle commune',()=>{
  for(const f of ['m01bis-play.js','m02bis-play.js']){
    const s=src(f);
    assert.match(s,/playerTravelSpeed\(/,f);
    assert.match(s,/travelScale\(/,f);
    assert.doesNotMatch(s,/xrTravelSpeed\(2\.9,4\.6/,f+' : ancien 2,9 / 4,6');
    assert.doesNotMatch(s,/\?4\.3:2\.9\+/,f+' : ancien 4,3');
  }
  assert.match(src('game-logic.js'),/playerTravelSpeed\(\{crouched:p\.crouched/);
});

const mantleGame=(boxes,x,z)=>{const g=new ArenaGame(boxes,()=>.5);g.reset('ghju');g.nextWave=Infinity;g.toSpawn=0;Object.assign(g.player,{x,z,elevation:0,grounded:true});return g;};
test('escalade : une caisse étroite se grimpe sans être « parfaitement aligné »',()=>{
  const crate={x:0,z:0,y:0,hx:.5,hz:.5,height:.9,kind:'crate'};
  for(const [x,dir] of [[0,[0,-1]],[.4,[0,-1]],[-.4,[0,-1]],[.95,[0,-1]],[-.95,[0,-1]],[0,[.6,-1]],[0,[-.9,-1]]]){
    const g=mantleGame([crate],x,1.2),m=findPlayerMantle(g,g.player,dir[0],dir[1]);
    assert.ok(m,'x '+x+' dir '+dir);
    assert.ok(Math.abs(m.toX)<=.5&&Math.abs(m.toZ)<=.5,'on se pose sur le dessus de la caisse');
  }
});
test('escalade : rien ne change pour ce qu\'on ne peut pas grimper (objet trop haut, caisse trop loin, mantle:false, niveau 13)',()=>{
  const crate={x:0,z:0,y:0,hx:.5,hz:.5,height:.9,kind:'crate'};
  for(const [b,x,z] of [[{...crate,height:2.6},0,1.2],[{...crate,mantle:false},0,1.2],[crate,2.2,.2],[{...crate,kind:'wall'},0,1.2]]){
    const g=mantleGame([b],x,z);assert.equal(findPlayerMantle(g,g.player,0,-1),null);
  }
  const g=mantleGame([{x:0,z:0,y:0,hx:.5,hz:.5,height:.9,kind:'crate'}],.95,1.2);
  assert.equal(findPlayerMantle(g,g.player,0,-1,{legacy:true}),null,'le chapitre 13 garde son rayon unique');
});

test('couvert : un objet bas (dès 0,78 m) abrite un joueur accroupi',()=>{
  assert.equal(COVER_MIN_HEIGHT,.78);
  const wall=h=>({x:0,z:-1,y:0,hx:1.2,hz:.2,height:h,kind:'barrier'});
  const p={x:0,z:.2,elevation:0};
  const low=findPlayerCover(p,[wall(.9)],0);
  assert.ok(low&&low.low,'0,9 m : à couvert, accroupi');
  assert.equal(findPlayerCover(p,[wall(.6)],0),null,'0,6 m : trop bas pour abriter');
  const tall=findPlayerCover(p,[wall(2)],0);
  assert.ok(tall&&!tall.low,'2 m : à couvert debout');
});

test('couvert : accroupi automatiquement derrière un objet bas, relevé en quittant, jamais relevé si accroupi à la main',()=>{
  const p={};
  assert.equal(autoCoverCrouch(p,{low:true,stand:false},{crouched:false}),true,'objet bas : accroupi');
  assert.equal(autoCoverCrouch(p,{low:true,stand:true},{crouched:true}),false,'on se lève pour tirer par-dessus');
  assert.equal(autoCoverCrouch(p,{low:true,stand:false},{crouched:false}),true,'puis on se rebaisse');
  assert.equal(autoCoverCrouch(p,null,{crouched:true}),false,'quitter le couvert : on se relève');
  assert.equal(autoCoverCrouch(p,null,{crouched:false}),false);
  assert.equal(autoCoverCrouch(p,{low:true,stand:false},{crouched:false,lowCeiling:false}),true);
  assert.equal(autoCoverCrouch(p,{low:false},{crouched:true}),false,'couvert haut : on se relève');
  const manual={};
  assert.equal(autoCoverCrouch(manual,{low:true,stand:false},{crouched:true}),true);
  assert.equal(autoCoverCrouch(manual,null,{crouched:true}),true,'accroupi à la main : on le reste');
  const ceiling={};
  autoCoverCrouch(ceiling,{low:true,stand:false},{crouched:false});
  assert.equal(autoCoverCrouch(ceiling,null,{crouched:true,lowCeiling:true}),true,'sous un plafond bas : on reste accroupi');
});

test('couvert dans le moteur : accroupi puis relevé tout seul',()=>{
  const g=new ArenaGame([],()=>.5);g.nextWave=Infinity;g.toSpawn=0;Object.assign(g.player,{x:0,z:0,grounded:true});
  const cover={vx:0,vz:0,low:true,stand:false,moving:false};
  g.step(1/60,{coverMove:cover});assert.equal(g.player.crouched,true);
  g.step(1/60,{});assert.equal(g.player.crouched,false,'quitter le couvert relève le joueur');
  g.player.crouched=true;g.step(1/60,{coverMove:cover});g.step(1/60,{});
  assert.equal(g.player.crouched,true,'un accroupi manuel reste accroupi');
});
