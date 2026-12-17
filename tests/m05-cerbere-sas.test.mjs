import test from 'node:test';
import assert from 'node:assert/strict';
import {layCerbereSas,syncFixtureColors} from '../dist/m05-cerbere-sas.js';
import {CERBERE_ARENA as C} from '../dist/m05-cerbere-arena.js';
import {DOORS,roomAt} from '../dist/ligne9-layout.js';

test('Sas Orme: both profiles keep the centre, thresholds, and door clear',()=>{
 const door=DOORS.find(d=>d.id===C.gate);
 assert.deepEqual([door.fixed,door.centre,door.width,door.height],[51,78,4,3.7]);
 assert.equal(roomAt(47.7,78),C.corridor);
 for(const low of [false,true]){
  const pieces=[],floors=[],ceilings=[],M=new Proxy({},{get:(_,k)=>k});
  assert.equal(layCerbereSas(M,{piece:(...a)=>pieces.push(a),floorRect:(...a)=>floors.push(a),ceilRect:(...a)=>ceilings.push(a)},low).length,10);
  assert.ok(pieces.every(([,x,y,z,w,h,d])=>y>=3.29||y+h<=.035||Math.abs(z-78)-d/2>=1.48));
  assert.ok(floors.every(([m,a,b,z1,z2,y])=>a>=44&&b<=51&&z1>=76&&z2<=80&&y<=.015));
  assert.ok(ceilings.every(([,a,b,z1,z2,y])=>y>=door.height));
 }
});

test('Stable fixture colours do not trigger uploads; changes write just the affected slot',()=>{
 const mesh={setColorAt:(i,c)=>writes.push([i,c.value]),instanceColor:{}},writes=[];
 const color={copy(v){this.value=v;return this;},multiplyScalar(v){this.value*=v;return this;}};
 const f=[{kind:'tube',color:1,level:.78},{kind:'emergency',color:1,level:.02}],s={colorWrites:0,uploads:0};
 syncFixtureColors(mesh,f,color,s);
 for(let i=0;i<30;i++)syncFixtureColors(mesh,f,color,s);
 assert.deepEqual(s,{colorWrites:2,uploads:1});
 assert.deepEqual(writes,[[0,.78],[1,.22]]);
 f[1].level=.21;syncFixtureColors(mesh,f,color,s);
 assert.equal(s.uploads,1);
 f[0].level=.078;syncFixtureColors(mesh,f,color,s);
 assert.deepEqual(writes[2],[0,.078]);
 assert.deepEqual(s,{colorWrites:3,uploads:2});
});
