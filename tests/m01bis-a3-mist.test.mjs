import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {MIST_ORIGIN,MIST_SHELLS,a3MistStrength,a3MistDensity,a3LowMistDensity,makeA3Mist} from '../dist/m01bis-a3-mist.js';
test('la brume efface les basses limites et conserve la ligne du ciel',()=>{
 for(const a of [0,.13,.32,.61,.89,1]){
  const visible=y=>MIST_SHELLS.reduce((a0,_,i)=>a0*(1-a3MistDensity(y,a,i)),1);
  assert.ok(visible(-14)<.018);
  assert.ok(visible(1)<visible(5));
  assert.ok(visible(18)>.90);
  assert.ok(Math.abs(a3MistDensity(1,0,0)-a3MistDensity(1,1,0))<1e-8);
 }
 assert.equal(a3MistStrength(97,-92.35),1);
 assert.equal(a3MistStrength(115,-96.8),1);
 assert.ok(a3MistStrength(87,-92.35)>0&&a3MistStrength(87,-92.35)<1);
 assert.equal(a3MistStrength(112,-70),0);
 assert.equal(a3MistStrength(118.55,-83.0),0);
 assert.ok(a3MistStrength(118.55,-85)>0&&a3MistStrength(118.55,-85)<1);
 assert.equal(a3MistStrength(122.55,-83.0),1);
});
test('la brume reste en dehors de la montée et de la terrasse',()=>{
 for(const low of [false,true]){
  const m=makeA3Mist(T,new T.Scene(),{low});
  assert.equal(m.group.children.length,5);
  assert.equal(m.update(112,-92),1);
  assert.equal(m.group.visible,true);
  for(const s of m.group.children)assert.ok(s.material.transparent&&!s.material.depthWrite&&[T.BackSide,T.DoubleSide].includes(s.material.side)&&s.userData.noWorldShadow);
  const g=m.group.children[0];g.updateMatrixWorld(true);
  for(const [x,z] of [[85.4,-92.3],[88.8,-92.35],[96.4,-92.35],[107.6,-92.35],[115.7,-92.35],[115.72,-97.21],[125.15,-86.65]]){
   const f=((x-MIST_ORIGIN.x)/MIST_SHELLS[0].rx)**2+((z-MIST_ORIGIN.z)/MIST_SHELLS[0].rz)**2;
   assert.ok(f<.92,[x,z,f]);
   assert.equal(a3LowMistDensity(x,z,0),0,[x,z]);
  }
  assert.equal(m.update(118.55,-82.25),0);
  assert.equal(m.group.visible,true);
  assert.equal(a3LowMistDensity(118.55,-81.5,0),0);
  for(const x of [110.65,118.55,126.65])assert.equal(a3LowMistDensity(x,-65.32,0),0);
  assert.ok(a3LowMistDensity(125.2,-79,0)>.28);
  assert.equal(m.update(110.3,-92,false),0);
  assert.equal(m.group.visible,false);
 }
});
