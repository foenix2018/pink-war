import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {watchMastProfile} from '../dist/m01-watch-post-profile.js';
import {createM01SiegeAmbiance} from '../dist/m01-siege-ambiance.js';

test('watch-post legs narrow towards the faceted cabin with no solid mast',()=>{
  for(const height of [28,30,32,33]){
    const p=watchMastProfile(height);
    assert.equal(p.legs.length,16);
    assert.equal(p.braces.length,32);
    assert.equal(p.rings.length,16);
    assert.ok(p.sections.every((s,i)=>i===0||s.half<p.sections[i-1].half));
    assert.ok(p.cap.every((s,i)=>i===0||s.y>p.cap[i-1].y));
    assert.ok(p.cap.some(s=>s.r>3));
    assert.ok(p.legs.flat(2).every(Number.isFinite));
  }
});
for(const performance of [true,false])test(`watch posts retain the static geometry and light budget (performance=${performance})`,()=>{
  const scene=new T.Scene(),obstacles=[{x:0,z:13,hx:10,hz:5,height:7}];
  const before=JSON.stringify(obstacles),ambiance=createM01SiegeAmbiance(T,scene,{performance,obstacles});
  const stats=ambiance.stats();
  assert.equal(stats.watchPosts,4);
  assert.equal(stats.addedColliders,0);
  assert.ok(stats.meshes<50);
  assert.ok(stats.triangles<25000);
  assert.ok(stats.maxDynamicLights<=(performance?2:3));
  assert.equal(JSON.stringify(obstacles),before);
  ambiance.dispose();
});
