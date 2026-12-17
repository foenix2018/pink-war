import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame,WEAPONS} from '../dist/game-logic.js';
import {attachNovaAmmo} from '../dist/nova-ammo-display.js';

test('side counter tracks NOVA shots to zero and refills only when gameplay finishes the reload',()=>{
 const game=new ArenaGame([],()=>.5);
 game.configureWeaponAccess({mode:'arena',level:12});
 game.ownedWeapons.add(4);assert.ok(game.selectWeapon(4));game.nextWave=-1;
 const screen=attachNovaAmmo(new T.Group()),update=()=>{screen.setAmmo(game.ammo[4]);return screen.mesh.userData.ammo;};
 const tick=(n)=>{for(let i=0;i<n;i++)game.step(1/60,{});};
 tick(20);assert.equal(update(),WEAPONS[4].capacity);
 for(const left of [3,2,1,0]){
  assert.ok(game.shoot({x:0,y:1.55,z:22},{x:0,y:0,z:-1},1));
  assert.equal(update(),left);if(left>0)tick(30);
 }
 if(game.reloadRemaining===0)assert.ok(game.reload());tick(120);assert.ok(game.reloadRemaining>0);assert.equal(update(),0);
 tick(30);assert.equal(game.reloadRemaining,0);assert.equal(update(),WEAPONS[4].capacity);
 screen.dispose();
});

test('both digits are legible from either side and update privately only when ammo changes',()=>{
 const a=attachNovaAmmo(new T.Group()),b=attachNovaAmmo(new T.Group());
 assert.equal(a.mesh.material,b.mesh.material);assert.notEqual(a.mesh.geometry,b.mesh.geometry);
 a.setAmmo(23);assert.equal(b.mesh.userData.ammo,0);
 const uv=a.mesh.geometry.getAttribute('uv'),v=uv.version;
 assert.equal(a.setAmmo(23),false);assert.equal(uv.version,v);
 assert.equal(uv.getX(0),uv.getX(8));assert.equal(uv.getX(4),uv.getX(12));
 assert.ok(uv.getX(4)>uv.getX(0));
 for(const side of [-1,1]){
  const ray=new T.Raycaster(new T.Vector3(side,.056,-.122+side*.015),new T.Vector3(-side,0,0));
  assert.ok(ray.intersectObject(a.mesh,false).length>0);
 }
 assert.equal(a.setAmmo(0),true);assert.equal(uv.version,v+1);
 a.dispose();b.dispose();
});
