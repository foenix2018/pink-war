import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {PERIMETER} from '../dist/m17-perimeter-data.js';
import {perimeterColliders} from '../dist/m17-zones.js';
import * as L from '../dist/m17-layout.js';
import {ArenaGame} from '../dist/game-logic.js';

test('les quatre remparts sont présents, fermés, au-dessus du terrain et budgétés',()=>{
 const rows=perimeterColliders(L.Y),walls=rows.filter(c=>c.kind==='Rempart de Vesper');
 assert.equal(walls.length,4);assert.equal(rows.length-4,19);
 for(const side of PERIMETER){
  const gz=readFileSync(new URL('../dist/assets/m17/perimetre-'+side.zone+'.glb.gz',import.meta.url));
  assert.equal(gunzipSync(gz).length,side.bytes);assert.ok(gz.length<180000);
 }
 assert.ok(PERIMETER.reduce((sum,c)=>sum+c.triangles,0)<49000);
 for(const edge of [-188,188]){
  for(let off=-188;off<=188;off+=2)for(const [x,z] of [[edge,off],[off,edge]]){
   const w=walls.find(c=>Math.abs(c.x-x)<c.hx&&Math.abs(c.z-z)<c.hz);
   assert.ok(w&&w.y<L.groundSample(x,z)&&w.y+w.height>L.groundSample(x,z)+13);
  }
 }
});

test('la physique ne laisse pas traverser les murs ; les accès et l’extraction restent dégagés',()=>{
 const rows=perimeterColliders(L.Y), cols=L.buildCollisions();
 for(const r of rows)assert.ok(cols.some(c=>c.id===r.id));
 for(const [x,z] of [...L.GUIDES.flat().map(p=>[p.x,p.z]),...L.EXPLORATION.flatMap(r=>r.points.map(([x,z])=>[x,z])),...L.objectiveStations().map(p=>[p.face.x,p.face.z])]){
  assert.ok(!rows.some(c=>Math.abs(c.x-x)<c.hx+1&&Math.abs(c.z-z)<c.hz+1),x+' / '+z);
 }
 for(const [sx,sz] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const game=new ArenaGame(cols,()=>.5,L.createTraversal());
  game.nextWave=Infinity;game.mode='campaign';
  const x=sx*182,z=sz*182;
  Object.assign(game.player,{x,z,elevation:L.groundSample(x,z),grounded:true,verticalSpeed:0});
  const yaw=Math.atan2(-sx,-sz);
  for(let i=0;i<245;i++)game.step(1/60,{x:0,z:-1,yaw,moveYaw:yaw});
  const d=game.player.x*sx+game.player.z*sz;
  assert.ok(d>183&&d<187,[sx,sz,d].join(' / '));
 }
});
