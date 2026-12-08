import test from 'node:test';
import assert from 'node:assert/strict';
import {MAT,gradeVesperSurface} from '../dist/m03-sector.js';

const chroma = c => Math.max(...c)-Math.min(...c);
const value = ([r,g,b])=>.2126*r+.7152*g+.0722*b;

test('Vesper pavement is neutral and retains the baked contrast in rain',()=>{
 for(const id of [MAT.ROAD,MAT.WET,MAT.CONCRETE]){
  const old=[.37,.28,.61], dark=gradeVesperSurface(id,...old), light=gradeVesperSurface(id,...old.map(v=>v*1.5));
  assert.ok(chroma(dark)<.065);
  assert.ok(Math.abs(value(dark)-value(old))<.025);
  assert.ok(value(light)>1.49*value(dark));
 }
});

test('Vesper keeps distinct brick, glazing, symbolic paint and light sources',()=>{
 const brick=gradeVesperSurface(MAT.BRICK,.55,.31,.25);
 assert.ok(brick[0]>brick[1]&&brick[1]>brick[2]);
 assert.equal(chroma(gradeVesperSurface(MAT.WINDOW,.51,.28,.54)),0);
 for(const id of [MAT.WHITE,MAT.CYAN,MAT.PINK,MAT.RED,MAT.AMBER,MAT.SIGN,MAT.PLANT,MAT.RIFT]){
  assert.deepEqual(gradeVesperSurface(id,1,.53,.2),[1,.53,.2]);
 }
});
