import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=n=>readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');
test('the campaign pages use the shared cover control for the camera and hero pose',()=>{
 const small={1:['niveau1bis','m01bis-play'],2:['niveau2','m02bis-play'],5:['ligne9','ligne9'],7:['foret','niveau7']};
 for(let level=1;level<=20;level++){
  if(level===20)continue; // Convergence uses a separate loader and is checked below.
  const [page,boot]=small[level]??Array(2).fill('niveau'+level);
  assert.match(read(page+'.html'),new RegExp(boot+'\\.js(?:\\?v=|["\'])'),'page '+level);
  const code=read(boot+'.js');
  assert.match(code,/player-cover\.js\b/,'controller '+level);
  assert.match(code,/\.step\(/,'frame progression '+level);
  assert.match(code,/playerCover\.step\(/,'cover frame '+level);
  assert.match(code,/playerCover\.shoulderBlend/,'camera shoulder '+level);
  assert.match(code,/tpsAimFrame\([^,]+,\{[^}]*cover:playerCover\b/,'weapon shoulder '+level);
 }
});

test('Convergence uses the same cover and muzzle controls in its playable V50 entry',()=>{
 assert.match(read('niveau20.html'),/m20-v50-campaign-entry\.mjs/);
 const entry=read('m20-v50-campaign-entry.mjs'),player=read('m20-v32-player.mjs');
 assert.match(entry,/playerControl\?\.stepCover\(/);
 assert.match(entry,/game\.step\(dt,\{coverMove,/);
 assert.match(player,/createPlayerCover\(\)/);
 assert.match(player,/cover\.shoulderBlend/);
 assert.match(player,/tpsAimFrame\([^,]+,\{[^}]*\bcover\b/);
});
