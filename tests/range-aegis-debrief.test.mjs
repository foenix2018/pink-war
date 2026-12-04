import {test} from 'node:test';
import assert from 'node:assert/strict';
import {RANGE_DEBRIEF,rangeDebriefState} from '../dist/range-aegis-debrief.js';
import {ShootingRangeGame,RANGE_CONTROLS,RANGE_ARMORY} from '../dist/shooting-range.js';

test('the in-world readout shows existing session counters without changing playing state',()=>{
 const game=new ShootingRangeGame([],()=>.51,0,'ghju');
 assert.equal(rangeDebriefState(game).phase,'ready');
 game.trainingActive=true;game.trainingElapsed=19.93;game.trainingHits=2;game.score=290;
 assert.deepEqual(rangeDebriefState(game),{phase:'active',elapsed:19,hits:2,score:290});
 game.trainingActive=false;
 assert.equal(rangeDebriefState(game).phase,'result');assert.equal(rangeDebriefState(game).score,290);
 assert.equal(game.trainingElapsed,19.93);
});
test('the scoreboard is clear of the rack and mounted on the back wall, away from lane numbers',()=>{
 assert.ok(RANGE_DEBRIEF.minY>RANGE_ARMORY.height&&RANGE_DEBRIEF.maxY<4.5);
 assert.ok(RANGE_DEBRIEF.w<RANGE_ARMORY.width);
 assert.ok(RANGE_DEBRIEF.z>RANGE_ARMORY.z+RANGE_ARMORY.depth/2&&RANGE_DEBRIEF.z<36);
 assert.ok(RANGE_CONTROLS.every(c=>RANGE_DEBRIEF.minY>c.y+1));
});
