import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {NANO_STORAGE_PREFIX} from '../dist/nano-forge.js';
import {parsePWM} from '../dist/blender-models.js';
import {createFieldEncounter} from '../dist/m01bis-defense-play.js';
import {mountRebuiltViewmodel} from '../dist/rebuilt-fps-viewmodel.js';

const file=name=>readFileSync(new URL('../dist/'+name,import.meta.url));
const texture=()=>new T.DataTexture(new Uint8Array([128,128,255,255]),1,1);
// Avant-bras modelés dans Blender : un fichier par tenue, plus la manche commune (V2, décembre 2026).
const load=async stage=>{const b=file('assets/heroes/'+(stage?'fps_bras_'+stage:'fps_manche')+'.pwm');return {
 piece:parsePWM(T,b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)),maps:{map:texture(),normalMap:texture(),roughnessMap:texture()}};};
test('N1 active la tenue équipée du bon héros avant le combat et pendant les vagues; pas de déblocage implicite',async()=>{
 const saved=new Map();
 const realStorage=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v)}});
 try{
  for(const hero of ['ghju','lylu']){
   const key=NANO_STORAGE_PREFIX+hero;
   const suit={version:1,suitVersion:1,suitStage:6,equippedSuit:6,discovered:[2,3,4,5,6].map(n=>'tenue-'+n)};
   saved.clear();saved.set(key,JSON.stringify(suit));
   const idle=new ArenaGame([],()=>.4,null,hero);
   idle.configureWeaponAccess({mode:'campaign',level:1}).enableArmorShield();
   const other=new ArenaGame([],()=>.4,null,hero==='lylu'?'ghju':'lylu');
   other.configureWeaponAccess({mode:'campaign',level:1}).enableArmorShield();
   assert.equal(other.suitStage,1);assert.equal(other.player.jetpackEnabled,false);
   const battle=createFieldEncounter(8,{T,scene:new T.Scene(),hero,official:true});battle.start();
   for(const g of [idle,battle.game]){
    assert.equal(g.suitStage,6);assert.equal(g.shieldCapacity,240);
    assert.equal(g.suitStats.resistance,.4);assert.equal(g.suitStats.shieldResistance,.55);
    assert.equal(g.player.doubleJumpEnabled,true);assert.equal(g.player.jetpackEnabled,true);assert.equal(g.player.jetpackDuration,3);
   }
   const scene=new T.Scene(),camera=new T.PerspectiveCamera();
   const fps=mountRebuiltViewmodel(T,scene,camera,hero,{outfitPlates:true,loadPlates:load});
   fps.update(idle,{dt:1/60});assert.equal(await fps.outfitArms.ready,true);fps.update(battle.game,{dt:1/60});
   assert.equal(fps.suitLevel,6);assert.equal(fps.outfitArms.snapshot().stage,6);assert.ok(fps.outfitArms.snapshot().pieces>=2);
   assert.ok(fps.outfitArms.holders.every(h=>h.scale>.6&&h.scale<1.6));
   assert.equal(saved.get(key),JSON.stringify(suit),'le rejeu ne réécrit pas le profil');
   saved.set(key,JSON.stringify({...suit,discovered:[]}));
   const invalid=new ArenaGame([],()=>.4,null,hero);invalid.configureWeaponAccess({mode:'campaign',level:1});
   assert.equal(invalid.suitStage,1);
   fps.outfitArms.dispose();
  }
 }finally{if(realStorage)Object.defineProperty(globalThis,'localStorage',realStorage);else delete globalThis.localStorage;}
});
