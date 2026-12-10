import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {createWorldShadows} from '../dist/world-shadows.js';
import {setShadowsEnabled} from '../dist/shadow-options.js';

function setup(){
 const renderer={shadowMap:{}},scene=new T.Scene(),light=new T.DirectionalLight();
 scene.add(light);
 const focus={x:0,z:0,elevation:0};
 return {renderer,scene,light,focus,shadows:createWorldShadows(T,{scene,renderer,light,profile:{shadowMoveThreshold:2,artQuality:'high'}})};
}
test('fixed 4bis decor retains a visible shadow map without idle redraws',()=>{
 setShadowsEnabled(true);
 const {renderer,shadows,focus}=setup();
 try{
  shadows.update(0,focus,{revision:'idle'});
  const before=shadows.stats().updates;
  for(let i=1;i<=180;i++)shadows.update(i/60,focus,{revision:'idle'});
  assert.equal(shadows.stats().updates,before);
  assert.equal(renderer.shadowMap.enabled,true);
  shadows.update(3.12,focus,{revision:'opening-door'});
  assert.equal(shadows.stats().updates,before+1);
  focus.z=3;shadows.update(3.13,focus,{revision:'opening-door'});
  assert.equal(shadows.stats().updates,before+2);
  shadows.update(3.25,focus,{revision:null});
  assert.equal(shadows.stats().updates,before+3,'actual combat or moving actors use the normal update rate');
  setShadowsEnabled(false);shadows.update(3.29,focus,{revision:'paused'});
  assert.equal(renderer.shadowMap.enabled,false);
  setShadowsEnabled(true);shadows.update(3.30,focus,{revision:'paused'});
  assert.equal(shadows.stats().updates,before+4,'enabling shadows refreshes immediately');
 }finally{shadows.dispose();setShadowsEnabled(true)}
});
test('existing levels without an idle revision keep periodic refresh',()=>{
 const {shadows,focus}=setup();
 try{
  shadows.update(0,focus);
  shadows.update(.20,focus);
  shadows.update(.40,focus);
  assert.equal(shadows.stats().updates,3);
 }finally{shadows.dispose()}
});
