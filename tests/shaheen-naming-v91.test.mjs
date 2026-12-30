import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {EVAC_LINES,EVAC_SHOTS,EVAC_DURATION} from '../dist/m16-evacuation-plan.js';
import {goelandCaption,GOELAND_ANIMATIC_SRC} from '../dist/m16-goeland-animatic.js';
import {OBJECTIVES,STORIES,newPrisonState} from '../dist/prison-state.js';
import {PRISON_RESCUE_HISTORY} from '../dist/prison-story-continuity.js';
const code=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('Shaheen visible in the five original N16 cues, exact timing and sequence unchanged',()=>{
 assert.equal(EVAC_DURATION,28);assert.equal(EVAC_SHOTS.length,9);assert.equal(EVAC_LINES.length,5);
 assert.deepEqual(EVAC_LINES.map(l=>[l.start,l.end,l.who]),[[5.4,7.75,'GHJU'],[7.96,9.65,'LYLU'],[9.9,11.45,'GABY'],[11.65,13.25,'GABY'],[14.05,16.5,'CARA']]);
 assert.equal(goelandCaption(8.5).text,'Shaheen ! On arrive !');assert.doesNotMatch(JSON.stringify(EVAC_LINES),/Goéland/i);
 assert.match(code('dist/m16-evacuation.html'),/Le Shaheen · Évacuation AEGIS/);assert.doesNotMatch(code('dist/m16-evacuation.html'),/Le Goéland/);
 assert.match(code('dist/m16-goeland-animatic.js'),/Le Shaheen : séquence illustrée sans voix ni musique/);
 const u=new URL(GOELAND_ANIMATIC_SRC);assert(u.pathname.endsWith('/m16-goeland-animatic-v2.mp4'));assert.equal(u.searchParams.get('v'),'91-shaheen');
});
test('N19 actual drop caption names Shaheen, same countdown',()=>{
 const js=code('dist/ile-play.js');assert.match(js,/COMPTE=\[\[\.4,'Le Shaheen est sur l’île\. ORDRE nous a déjà vus\.'/);
 assert.doesNotMatch(js,/Le Goéland/);
 assert.match(code('dist/ile.html'),/ile-play\.js\?v=[^"]+-shaheen-v91/);
});
test('Prison objectives and dialogue name Shaheen, stage coordinates and save identity unchanged',()=>{
 assert.equal(OBJECTIVES.length,11);assert.equal(STORIES.length,11);assert.equal(OBJECTIVES[9].label,'Rejoindre le Shaheen');
 assert.deepEqual([OBJECTIVES[9].x,OBJECTIVES[9].z,OBJECTIVES[9].r],[0,-62,2.5]);
 assert.deepEqual([OBJECTIVES[10].x,OBJECTIVES[10].z,OBJECTIVES[10].r,OBJECTIVES[10].aircraft],[0,-81,2.5,true]);
 assert.match(OBJECTIVES[10].hint,/du Shaheen/);assert.match(JSON.stringify(STORIES[9]),/Shaheen, nous arrivons/);assert.match(JSON.stringify(STORIES[10]),/Le Shaheen est là/);
 assert.doesNotMatch(JSON.stringify([OBJECTIVES,STORIES]),/Goéland/i);assert.equal(newPrisonState().version,1);assert.equal(newPrisonState().stage,0);
 assert.match(PRISON_RESCUE_HISTORY,/par le Shaheen/);assert.doesNotMatch(PRISON_RESCUE_HISTORY,/Goéland/);
 assert.match(code('dist/m16-evacuation-route.js'),/pink-wars-m16-evacuation-film-v1/);
});
test('Official story documentation has the name Shaheen, no change to character roles',()=>{
 assert.match(code('docs/pink-wars/BIBLE_NARRATIVE_V4_GOLD_STANDARD.md'),/Le Shaheen évacue le groupe\. GHJU refuse/);
 assert.match(code('docs/pink-wars/M19_ILE_2026-12-25.md'),/drone AEGIS « Shaheen »/);
});
