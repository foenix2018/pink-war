import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL('../dist/'+name,import.meta.url),'utf8');

test('only a direct stand launch bypasses the survival map; graphics recovery preserves the choice',()=>{
 const game=read('game.js'),scene=read('scene.js');
 assert.match(game,/const startInRange=boot\?\.intent==='play'&&selectedMode==='training'/);
 assert.match(game,/createScene\([^\n]+,\{startInRange\}\)/);
 assert.match(scene,/if\(startInRange\)setRangeActive\(true\);\s*else\{\s*ensureArena\(\)/);
 assert.match(scene,/createScene\(nextCanvas, nextQuality, true,character.id,\{startInRange:rangeActive\}\)/);
});

test('returning to survival restores its collision set and Vesper only requests its own sky',()=>{
 const scene=read('scene.js');
 const end=scene.slice(scene.indexOf('async function prepareCampaign'));
 assert.match(end,/if\(!enabled\|\|variant==='breach'\|\|baseCampaignArt\)return;\s*loadMorningSky\(\)/);
 const range=end.slice(end.indexOf('function setRangeActive'));
 assert.match(range,/if\(!campaignActive&&!rangeActive\)ensureArena\(\)/);
 assert.match(range,/\.\.\.\(rangeActive\?rangeObstacles:campaignActive\?campaignArt.obstacles:arenaObstacles\)/);
});
