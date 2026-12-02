import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {AREAS,createTraversal,buildCollisions} from '../dist/m08-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {JANUS_FLOORS,floorSeams,janusStepSurface,rainPoolOutline} from '../dist/m08-floor-finishes.js';

test('all JANUS areas have their own documented material and bounded seams that add no collision',()=>{
 assert.equal(Object.keys(JANUS_FLOORS).length,11);
 assert.ok(new Set(Object.values(JANUS_FLOORS).map(o=>o.material)).size>=8);
 for(const a of AREAS){
  const m=JANUS_FLOORS[a.id];
  assert.ok(m,a.id);
  for(const [x1,x2,z1,z2] of floorSeams(a,m))
   assert.ok(x1>a.x1&&x2<a.x2&&z1>a.z1&&z2<a.z2&&x2>x1&&z2>z1,a.id);
 }
});
test('walking on concrete, tarmac and metal follows the correct elevation on both routes',()=>{
 const t=createTraversal();
 assert.equal(janusStepSurface({x:-26,z:90}),'tarmac');
 assert.equal(janusStepSurface({x:24,z:83}),'concrete');
 assert.equal(janusStepSurface({x:-40,z:39,elevation:t.height(-40,39)}),'metal');
 assert.equal(janusStepSurface({x:-40,z:39,elevation:0}),'concrete');
 assert.equal(janusStepSurface({x:85,z:-82,elevation:t.height(85,-82)}),'metal');
 assert.equal(janusStepSurface({x:85,z:-82,elevation:0}),'tarmac');
 assert.equal(janusStepSurface({x:-66,z:-71}),'metal');
});
test('the rain pool has an irregular outline; adaptation has a hardware signal, not a ring on the floor',()=>{
 const lengths=rainPoolOutline().map(p=>Math.hypot(...p));assert.ok(Math.max(...lengths)-Math.min(...lengths)>.25);
 const art=readFileSync(new URL('../dist/m08-art.js',import.meta.url),'utf8');
 assert.doesNotMatch(art,/RingGeometry|CircleGeometry/);
 assert.match(art,/pane\(supervisionAlarm,/);
 assert.match(art,/supervisionAlarm\.emissiveIntensity=learnt\.level/);
 assert.match(art,/floorSeams\(a,finish\)/);
});

test('the physical roof rail leaves the ramp mouth open in both directions',()=>{
 const traversal=createTraversal(),game=new ArenaGame(buildCollisions({open:['toit']}),()=>.5,traversal,'ghju');
 game.reset('ghju');game.nextWave=Infinity;game.invulnerable=1e9;
 const x=87,z=-55;Object.assign(game.player,{x,z,elevation:traversal.height(x,z),grounded:true});
 for(let i=0;i<850&&game.player.z>-78;i++)game.step(1/60,{z:-1,moveYaw:0,yaw:0});
 assert.ok(game.player.z<=-78,JSON.stringify(game.player));
 assert.ok(Math.abs(game.player.elevation-6)<.04);
 for(let i=0;i<850&&game.player.z<-57;i++)game.step(1/60,{z:1,moveYaw:0,yaw:0});
 assert.ok(game.player.z>=-57,JSON.stringify(game.player));
});
