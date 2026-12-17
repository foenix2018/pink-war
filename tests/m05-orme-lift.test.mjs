import test from 'node:test';
import assert from 'node:assert/strict';
import {finishOrmeLift} from '../dist/m05-orme-lift.js';
import {DOORS,ROOMS,roomAt} from '../dist/ligne9-layout.js';
import {m05GroundSurface} from '../dist/m05-floor-finish.js';

const M={plate:'plate',floorJoint:'joint',steel:'steel',dark:'dark',amber:'amber'};
const cabin=ROOMS.find(r=>r.id==='cabine');
function build(low) {
  const floors=[], ceiling=[], pieces=[];
  const stats=finishOrmeLift(cabin,M,{floorRect:(...a)=>floors.push(a),ceilRect:(...a)=>ceiling.push(a),piece:(...a)=>pieces.push(a)},low);
  return {floors,ceiling,pieces,stats};
}
test('Orme deck has separate staggered panels, dimensioned to the original walkable floor',()=>{
  const {floors,ceiling,stats}=build(false);
  assert.deepEqual(stats,{features:10,decking:12,cassettes:8,ribs:3});
  for(const [,x1,x2,z1,z2,y] of floors){
    assert.ok(x1>=cabin.x1&&x2<=cabin.x2&&z1>=cabin.z1&&z2<=cabin.z2&&y<=.009);
  }
  assert.equal(ceiling.length,9);
  assert.equal(m05GroundSurface({x:47,z:86}),'metal');
});
test('only flush threshold detail occupies the opening; reduced quality keeps the structure',()=>{
  const door=DOORS.find(d=>d.id==='cabine');
  const reachesDoor=([,x,y,z,sx,sy,sz])=>Math.abs(x-door.fixed)<.4+sx/2&&Math.abs(z-door.centre)<door.width/2+sz/2&&y<door.height;
  const full=build(false), low=build(true);
  for(const [,x,y,z,sx,sy] of full.pieces.filter(reachesDoor)){
    assert.ok(y+sy<=.027,JSON.stringify([x,y,z,sx,sy]));
  }
  assert.equal(roomAt(44.6,86),'cabine');
  assert.deepEqual(low.stats,full.stats);
  assert.ok(low.pieces.length<full.pieces.length);
});
