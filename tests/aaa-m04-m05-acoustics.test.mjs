import test from 'node:test';
import assert from 'node:assert/strict';
import {mix as m4} from '../dist/m04-acoustics.js';
import {buildCollisions} from '../dist/m04bis-layout.js';
import {segmentBox} from '../dist/world-collision.js';
import {mix as m5, acousticFlags} from '../dist/ligne9-acoustics.js';

test('JANUS relay powers each fan and the intervening server rack attenuates it',()=>{
 const obstacles=buildCollisions();
 for(const [z,id] of [[15,'server-vent-sud'],[43,'server-vent-nord']]){
  const p={x:52,z};
  assert.equal(m4(p,0,{done:[]}).sources.length,0);
  const done=['relais-est'];
  const clear=m4(p,0,{done}).sources[0];
  const blocked=m4(p,0,{done,obstacles,trace:segmentBox}).sources[0];
  assert.equal(clear.id,id);
  assert.equal(blocked.id,id);
  assert.equal(blocked.filter,850);
  assert.equal(blocked.level,clear.level*.25);
 }
 assert.equal(m4({x:-46,z:-80},0,{done:['stab-1','stab-2','stab-3']}).sources.length,0);
});
test('P9 pump startup, completion and checkpoint state',()=>{const p={x:-86,z:36};for(const [state,expected] of [[{done:[]},false],[{done:[],hold:{name:'pompes'}},true],[{done:['pompes']},true],[{done:[],hold:{name:'ecluse'}},false]])assert.equal(m5(p,0,{done:acousticFlags(state)}).sources.some(s=>s.id==='p9-36'),expected);assert.equal(m5({x:-20,z:43},0,{done:['tableau','delestage']}).sources.length,0);});
