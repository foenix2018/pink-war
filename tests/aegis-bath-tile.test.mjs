import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {bathTileAtlas,bathSleepZone} from '../dist/aegis-bath-tile.js';
import {APARTMENT_V3_FLOORS} from '../dist/aegis-apartment-v3.js';
test('the 2 private wet rooms share one ceramic atlas; grout and stone read on compact mode',()=>{
 assert.deepEqual(APARTMENT_V3_FLOORS.filter(f=>f.id.endsWith('-bain')).map(f=>f.finish),['bathTile','bathTile']);
 const a=bathTileAtlas(T),low=bathTileAtlas(T,true);
 assert.equal(low.map,a.map);assert.equal(low.normalMap,undefined);
 assert.ok(a.normalMap.image.data.length>0);
 const tex=a.map.image;assert.ok(tex.data[16*4]<tex.data[(35*tex.width+65)*4]-40);
});
test('private bedrooms and collective dorm switch off without swallowing bathrooms or hall light',()=>{
 for(const z of [-8.4,-.54])assert.ok(bathSleepZone({x:-6.38,z,elevation:0}));
 assert.ok(bathSleepZone({x:-8.15,z:-.46,elevation:-4.6}));
 for(const [x,z,elevation] of [[-9.2,-8.4,0],[-9.2,-.54,0],[-9.2,7.74,-4.6],[-6.22,11,-4.6]])assert.equal(bathSleepZone({x,z,elevation}),false);
});
