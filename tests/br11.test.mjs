import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {traceEnemyHit} from '../dist/game-logic.js';
import {enemyDurability,enemySightPoint,robotTargetSpheres} from '../dist/enemy-combat.js';
import {updateMeleeIntent} from '../dist/enemy-engagement.js';

const robot={form:'brute',x:0,z:0,yaw:0};
test('BR-11 • both embedded rigs have matching joints and a nominal height of 2.70 m',()=>{
 const rigs=[];
 for(const suffix of ['','_Lite']){
  const b=readFileSync(new URL('../dist/assets/enemies/BR11_Brute'+suffix+'.glb',import.meta.url));
  assert.equal(b.readUInt32LE(8),b.length);
  const scene=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString());
  assert.ok(scene.images.every(img=>img.bufferView!==undefined));
  const names=scene.skins[0].joints.map(i=>scene.nodes[i].name);
  assert.equal(names.length,15);
  for(const name of ['HandR','HandL','Spine','FootR','FootL','Head'])assert.ok(names.includes(name));
  const pos=scene.meshes[0].primitives.map(p=>scene.accessors[p.attributes.POSITION]);
  assert.ok(Math.abs(Math.max(...pos.map(a=>a.max[1]))-2.7)<.005);
  assert.ok(Math.abs(Math.min(...pos.map(a=>a.min[1])))<.005);
  rigs.push(names);
 }
 assert.deepEqual(...rigs);
});
test('BR-11 • the reactor takes the critical hit from the front only',()=>{
 const shot=(x,y,z)=>traceEnemyHit({x,y,z},{x,y,z:-z},robot);
 assert.equal(shot(0,1.96,-5).zone,'weakpoint');
 assert.equal(shot(0,1.96,-5).multiplier,2.5);
 assert.equal(shot(0,1.96,5).zone,'torso');
 assert.equal(shot(0,2.51,-5).multiplier,1);
 assert.equal(shot(.36,2.08,-5).zone,'torso');
 assert.equal(shot(.38,.4,-5).zone,'limb');
 assert.equal(enemyDurability(1,'brute'),340);
});
test('BR-11 • reactor turns with the body and follows floor height and crouch',()=>{
 const e={...robot,yaw:Math.PI/2,elevation:1,coverCrouch:.5};
 const c=robotTargetSpheres(e).find(z=>z.zone==='weakpoint');
 assert.ok(Math.abs(c.y-2.7)<.001);assert.ok(Math.abs(c.x+.42)<.001);
 assert.equal(traceEnemyHit({x:-5,y:c.y,z:0},{x:1,y:c.y,z:0},e).zone,'weakpoint');
 assert.ok(Math.abs(enemySightPoint(e).y-3.26)<.001);
});
test('BR-11 • the hammer reaches the target at the end of the original telegraph',()=>{
 const e={...robot,attackTimer:0},ctx={seen:true,allowed:true,player:{x:0,z:-1.5},blocked:()=>false};
 const strike=time=>updateMeleeIntent(e,{...ctx,time});
 assert.equal(strike(0),false);assert.equal(strike(.29),false);assert.equal(e.chargeProgress,.5);
 assert.equal(strike(.58),true);assert.equal(e.lastMeleeAt,.58);
});
