import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');

test('rebuilt campaign chapters mount the same canonical weapon and articulated hands, separate from the 3P rig',()=>{
 const view=read('rebuilt-fps-viewmodel.js');
 assert.match(view,/buildGun\(\{mats,gloves/);
 assert.match(view,/camera\.add\(gun\)/);
 assert.match(view,/setVariant\(g.weaponIndex\)/);
 assert.match(view,/animateHands/);
 assert.match(view,/dualLeft\.position\.x/);
 assert.doesNotMatch(view,/installPinkWarsSoldier/);
 for(const n of [1,2]){
  const game=read('m0'+n+'bis-play.js');
  assert.match(game,/mountRebuiltViewmodel\(T,scene,camera,hero\)/);
  assert.match(game,/visible:screenView==='fps'/);
  assert.match(game,/update\([^\n]*\{visible:false\}/);
 }
});
test('chapter one restores native touch handlers and does not tie the shot button to a spawned encounter',()=>{
 const game=read('m01bis-play.js');
 assert.match(game,/createPinkWarsTouch\(canvas,\{swipeLook:true,onAim/);
 assert.match(game,/if\(value\)fireEdge=true/);
 assert.match(game,/onJump:tryJump/);
 assert.match(game,/lookDX\*\.003\+orbit\*\.65/);
 assert.match(game,/range.step\(g,dt\)/);
 assert.match(game,/g.trigger\(rigFiring,dt,ray.origin,ray.direction\)/);
 assert.match(game,/m01-pause-panel/);
 assert.match(game,/hudCommand\('reload'\)/);
 assert.match(read('m01bis-defense-play.js'),/elevation:height\(p.x,p.z\)\+\(p.jumpY\|\|0\)/);
});
