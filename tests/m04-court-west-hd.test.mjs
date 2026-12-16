import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m04bis-layout.js';
const art=readFileSync(new URL('../dist/m04bis-art.js',import.meta.url),'utf8');

test('west and south concrete have aligned albedo, normal and roughness data within the transfer budget',()=>{
 let bytes=0;
 for(const base of ['parvis-sud','seuil-ouest'])for(const kind of ['beton','relief','rugosite']){
  const buf=readFileSync(new URL('../dist/assets/m04bis/'+base+'-'+kind+'.webp',import.meta.url));
  assert.equal(buf.toString('ascii',8,12),'WEBP');assert.ok(buf.length>3000);
  bytes+=buf.length;
 }
 assert.ok(bytes<420*1024,bytes);
 assert.match(art,/mat\.normalScale\.set\(\.88,\.88\)/);
 assert.match(art,/mat===westApron\)uv\.setXY\(i,\(X\+39\.75\)\/8\.4,\(Z-24\.4\)\/7\.2\)/);
 assert.equal(new Set([...art.matchAll(/WEST HD (\d\d)/g)].map(m=>m[1])).size,10);
});

for(const hero of ['ghju','lylu']){
 test(hero+' crosses the west drain and sill all the way to the relay without rising or stopping',()=>{
  const game=new ArenaGame(L.buildCollisions({open:L.DOORS.map(d=>d.id)}),()=>.53,L.createTraversal(),hero);
  game.nextWave=Infinity;game.toSpawn=0;
  Object.assign(game.player,{x:-29,z:27.35,elevation:0,grounded:true});
  assert.equal(game.blocked({x:-36,y:1.55,z:27.35},{x:-44,y:1.55,z:27.35}),false);
  for(let i=0;i<2400&&game.player.x>-87.5;i++)game.step(1/60,{x:-1,z:0,yaw:0,moveYaw:0});
  assert.ok(game.player.x<=-87.5);
  assert.equal(game.player.elevation,0);
  assert.equal(L.areaAt(game.player.x,game.player.z),'hangar');
 });
}
