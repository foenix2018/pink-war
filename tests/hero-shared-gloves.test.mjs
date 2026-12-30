import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createGlove} from '../dist/hands.js';
import {CARBON_GLOVE_STAGE,GLOVE_FINISHES} from '../dist/rlh-gloves.js';
import {fitFreeGlove,settleSixHand,SIX_HAND} from '../dist/hero-posing.js';
import {ARMOR_STAGES,suitCapabilities} from '../dist/armor-progression.js';

for(const [id,color] of [['ghju',0xff398d],['lylu',0x51b5ff]]){
 const palette={astraHero:id};
 for(const key of ['fabric','plate','trim','glow','accent','metal'])palette[key]=new T.MeshStandardMaterial({color});
 for(const fps of [true,false]){
  test(id+' · gant carbone commun · '+(fps?'FPS':'main libre'),()=>{
   const glove=createGlove(palette,{mirror:!fps,sleeve:fps,arm:fps});
   const native=glove.userData.rlh,parts=native.userData.parts;
   const hand=parts.filter(({part})=>!part.vambrace),arm=parts.filter(({part})=>part.vambrace);
   assert.equal(CARBON_GLOVE_STAGE,6);
   glove.userData.setLevel(6);
   const carbon=hand.map(({mesh})=>[mesh.visible,mesh.material.uuid]);
   assert(hand.some(({part,mesh})=>part.level===5&&mesh.visible));
   assert.equal(arm.length>0,fps);
   glove.userData.setLevel(7);
   const ivory=hand.map(({mesh})=>[mesh.visible,mesh.material.uuid]);
   assert.deepEqual(ivory.map(x=>x[0]),carbon.map(x=>x[0]));
   assert.notDeepEqual(ivory,carbon);
   const pivot=native.position.clone();
   for(const {level} of [...ARMOR_STAGES,ARMOR_STAGES[0]]){
    const expected=level===7?ivory:carbon;
    glove.userData.setLevel(level);
    assert.deepEqual(hand.map(({mesh})=>[mesh.visible,mesh.material.uuid]),expected);
    assert.equal(native.userData.finishStage,level===7?7:6);
    assert.equal(native.userData.materials.hardPlate.color.getHex(),level===7?0xc9bbad:0x30343b);
    const accent=native.userData.materials.hardAccent.color;
    assert.equal(accent.b>accent.r,id==='lylu');
    assert.equal(suitCapabilities(level).arc,level>=6);
    if(fps){
     for(const {mesh,part} of arm){
      assert.equal(mesh.visible,part.level<=Math.min(6,level)&&Math.min(6,level)<=part.max);
      if(mesh.visible&&part.key==='hardPlate')assert.equal(mesh.material.color.getHex(),GLOVE_FINISHES[level-1].plate);
     }
     glove.userData.setVambrace(false);glove.userData.setManche(false);
     assert(arm.every(({mesh})=>!mesh.visible));
     assert.deepEqual(hand.map(({mesh})=>[mesh.visible,mesh.material.uuid]),expected);
     glove.userData.animate({trigger:1,grip:.3,reload:.5},.03);
     assert.equal(native.scale.y,.81);
     glove.userData.setManche(true);glove.userData.setVambrace(true);
    }else{
     fitFreeGlove(native);settleSixHand(glove.userData.rig);
     assert.equal(native.scale.y,SIX_HAND.length);
     assert.equal(glove.userData.rig.etat.middle,SIX_HAND.pose.middle);
    }
    assert(native.position.equals(pivot));
   }
   glove.userData.dispose();
  });
 }
}

test('Astra · les gants du porteur neutre restent blancs même avec une palette rose',()=>{
 const palette={astraHero:'autre'};
 for(const k of ['fabric','plate','trim','glow','accent','metal'])palette[k]=new T.MeshStandardMaterial({color:0xff398d});
 const glove=createGlove(palette,{sleeve:false,arm:false});
 glove.userData.setLevel(7);
 const {hardAccent,hiVis}=glove.userData.rlh.userData.materials;
 for(const {color:c} of [hardAccent,hiVis]){
  assert.ok(c.r>0);assert.equal(c.r,c.b);assert.equal(c.r,c.g);
 }
});
