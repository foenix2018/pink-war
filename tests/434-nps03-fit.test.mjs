import test from 'node:test';
import {HERO_LIGHT} from '../dist/hero-lights.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createCharacterKit,createSoldier} from '../dist/soldier.js';
import {buildGun} from '../dist/weapons.js';
import {CHARACTERS} from '../dist/characters.js';
import {parsePWM} from '../dist/blender-models.js';
import {installShadowUnit} from '../dist/shadow-unit-game.js';
import {COMBAT_STAGES,combatPieces,COMBAT_FINISH} from '../dist/hero-combat-outfits.js';

// Tenues de combat 1 à 5 d'après la planche (tools/blender/combat_outfits.py) : plaques propres à chaque tenue,
// découpées sur la combinaison, qui remplacent les coques partagées une fois chargées.
const file=f=>readFileSync(new URL('../dist/'+f,import.meta.url));
const buffer=f=>{const b=file(f);return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);};
const createHero=profile=>{
  const kit=createCharacterKit(new T.Texture());
  const mats=Object.fromEntries(['dark','steel','armor','armorLight','rose','pale','violet','cyan'].map(key=>[key,new T.MeshStandardMaterial({color:0x728499})]));
  return createSoldier(kit,()=>buildGun({mats,gloves:kit.gloves,sleeve:false,makeFlash:parent=>{const o=new T.Object3D();parent.add(o);return o;}}),profile);
};
const map=()=>{const t=new T.DataTexture(new Uint8Array([128,128,255,255]),1,1);t.needsUpdate=true;return t;};
import {NPS03_SCALE,NPS03_OFFSET_Z,NPS03_EXIT_Y} from '../dist/nps03-model.js';
import {ArenaGame} from '../dist/game-logic.js';
import {heroFlightFlags} from '../dist/hero-capabilities.js';
import {applySuitLoadout,setRefugeSuitWorn,configureNanoForge} from '../dist/nano-forge.js';
const combatLoad=async stage=>({pieces:combatPieces(stage).map(([name])=>parsePWM(T,buffer('assets/heroes/'+name+'.pwm'))),maps:{normalMap:map(),roughnessMap:map(),map:map()}});
const plumeState=m=>{
 const f=m.jetpackFX.root;let visible=0;f.traverse(o=>{if(o.name==='Jetpack / flame'&&o.parent.visible)visible++;});
 return {f,visible,smoke:f.getObjectByName('Jetpack / smoke particles')?.count??0};
};
for(const profile of CHARACTERS)for(const mode of ['unarmed','mission']){
 test(profile.id+' '+mode+' : contact dorsal et effets sur 3, 4, 5, 6',async()=>{
  const model=createHero(profile),unit=installShadowUnit(model,profile,{combatLoad,loadHeroTexture:async()=>map()});
  const g=new ArenaGame([]);g.reset(profile.id);g.inHideout=mode==='unarmed';
  g.mode="campaign";configureNanoForge(g,{storage:null});g.nano.profile.suitStage=6;g.nano.profile.discovered.push('tenue-2','tenue-3','tenue-4','tenue-5','tenue-6');
  let frame=0;
  const step=(jmp,stage,n=1)=>{for(let i=0;i<n;i++){
   g.step(1/60,{jump:jmp});
   model.animate(++frame/60,false,0,0,0,1/60,{...heroFlightFlags(g.player),unarmed:mode==='unarmed'});
  }};
  for(const s of [3,4,5,6]){
   g.nano.profile.equippedSuit=s;applySuitLoadout(g);
   if(mode==='unarmed')setRefugeSuitWorn(g,true);
   const p=g.player;Object.assign(p,{grounded:true,elevation:0,verticalSpeed:0,airJumps:0,jumpHeld:false,jetpackActive:false,jetpackArmed:false});
   model.setLevel(s);
   if(s<6)assert.equal(await unit.combat.ready,true);
   assert.equal(model.equipmentLevel,s);
   assert.equal(p.jetpackEnabled,true);
   step(true,s);step(false,s,15);step(true,s,9);
   assert.equal(p.jetpackActive,true);
   const {f,visible,smoke}=plumeState(model);
   assert.equal(f.parent,model.body);assert.equal(visible,4);assert.equal(smoke,56);
   const nozzles=f.getObjectsByProperty('name','NPS-03 / tuyère orientable');assert.equal(nozzles.length,2);
   for(const nozzle of nozzles){
    const exit=nozzle.children.find(o=>o.isGroup);
    assert.ok(Math.abs(exit.position.y-NPS03_EXIT_Y)<1e-8);
    assert.ok(Math.abs(nozzle.parent.parent.scale.x-.118*.8)<1e-8);
    assert.ok(Math.abs(nozzle.parent.parent.position.z-.09*.8)<1e-8);
   }
   step(false,s,100);assert.equal(plumeState(model).smoke,0);assert.equal(plumeState(model).visible,0);
  }
  g.nano.profile.equippedSuit=2;applySuitLoadout(g);model.setLevel(2);
  assert.equal(g.player.jetpackEnabled,false);assert.equal(plumeState(model).smoke,0);
  model.dispose();
 });
}
test('Le modèle complet est exactement à 80 % et le pivot suit le dos sans modifier le squelette',()=>{
 assert.equal(NPS03_SCALE,.118*.8);assert.equal(NPS03_OFFSET_Z,.09*.8);
});
