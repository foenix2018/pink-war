import test from 'node:test';
import assert from 'node:assert/strict';
import {guardAwareness} from '../dist/m08-guard-awareness.js';
import {janusGuardPosts} from '../dist/m08-augmented-guards.js';
import {QUAY_WATCH_ACCESS} from '../dist/m08-quay-enclosure.js';

const posts=janusGuardPosts(QUAY_WATCH_ACCESS);
const toward=(p,d=2)=>({x:p.x+d*Math.sin(p.yaw),z:p.z+d*Math.cos(p.yaw),elevation:p.y});
test('posture cues distinguish badge desk, observation, console and interior ladder',()=>{
 assert.deepEqual(posts.map(p=>guardAwareness(p,toward(p))?.role),['signale au poste','observe','quitte le pupitre des yeux']);
 const p=posts[1],ladder={...toward(p,1.8),elevation:p.y-2};
 assert.equal(guardAwareness(p,ladder,null,false),null);
 assert.equal(guardAwareness(p,ladder,null,true)?.role,'surveille l’échelle');
 assert.ok(guardAwareness(p,ladder,null,true)?.pitch>.45);
});
test('awareness stays off for an opaque obstruction, wrong floor, rear and distant player',()=>{
 for(const p of posts){
  assert.equal(guardAwareness(p,toward(p),()=>true),null);
  assert.equal(guardAwareness(p,toward(p,-3)),null);
  assert.equal(guardAwareness(p,{...toward(p),elevation:p.y+4}),null);
  assert.equal(guardAwareness(p,toward(p,15)),null);
 }
});
