import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isM01StationSafe,STATION_EXIT_X,STREET_ENEMY_MIN_X} from '../dist/m01bis-station-safety.js';
import {FIELD_SECTORS,stepStation} from '../dist/m01bis-world.js';
import {fieldRoster} from '../dist/m01bis-field-data.js';
const play=readFileSync(new URL('../dist/m01bis-play.js',import.meta.url),'utf8');
test('the yard, all rooms, and the rear service route are peaceful through the original last gate',()=>{
 for(const [x,z] of [[-2.1,19.1],[-12.25,12.4],[-10.25,-1.73],[-7.42,-9.41],[10.96,-11.13],[-9.16,-19.19],[5.49,-36.30],[3.75,-41.8],[16.2,-41.6]])assert.equal(isM01StationSafe({x,z}),true);
 assert.equal(isM01StationSafe({x:17.4,z:-41.65}),false);
 assert.equal(stepStation(4,{x:-4.54,z:-21.40},true),5);
 assert.equal(stepStation(5,{x:5.49,z:-36.30},true),6);
 assert.equal(stepStation(6,{x:2.1,z:-41}),7);
 assert.equal(stepStation(7,{x:STATION_EXIT_X+.1,z:-41.6}),8);
 assert.doesNotMatch(play,/createGeneratorDefense|startGroupe\(/);
 assert.match(play,/return !isM01StationSafe\(player\)&&!defenseFailed/);
 // La zone suivante vit déjà pendant l'approche, mais elle ne connaît pas le joueur tant qu'il est à l'abri de la caserne.
 assert.match(play,/n===stage&&isM01StationSafe\(player\)/);
 assert.match(play,/if\(enApproche\(\)&&!activeFight\(\)&&!freeze\)fieldBattle\.veille\(dt\)/);
});
test('outside hostiles activate on the avenue and cannot patrol inside the station',()=>{
 assert.ok(STREET_ENEMY_MIN_X>STATION_EXIT_X+.45);
 assert.equal(FIELD_SECTORS[8].bounds.minX,STREET_ENEMY_MIN_X);
 assert.ok(fieldRoster(8).length>4&&fieldRoster(8).every(s=>!isM01StationSafe(s)&&s.x>STREET_ENEMY_MIN_X));
});
