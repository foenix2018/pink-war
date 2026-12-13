import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');

test('rebuilt campaign chapters use direct finger rotation and the common HUD',()=>{
 for(const level of ['m01bis-play','m02bis-play','niveau3','niveau4']){
  const code=read(level+'.js');
  assert.match(code,/mountCombatHud\(/);
  assert.match(code,/createPinkWarsTouch\(canvas,\{swipeLook:true/);
  assert.match(code,/lookDX[^\n]*\*/);
  assert.match(code,/step\(dt\)/);
 }
});
test('Chapter 2 makes the fire control available before a combat and renders real projectile travel',()=>{
 const code=read('m02bis-play.js');
 assert.match(code,/firing\|\|fireEdge/);
 assert.match(code,/\(!official&&\(!inFight\|\|!encounter\)\)/);
 assert.match(code,/g.trigger\(shooting,dt,aim.origin,aim.direction\)/);
 assert.match(code,/range.step\(g,dt\)/);
 assert.match(code,/feedback\?\.update\(g,dt\)/);
 assert.match(read('campaign-combat-effects.js'),/\.update\(game\.bullets/);
 assert.match(read('niveau2.html'),/id="m02-pause-panel"/);
});
