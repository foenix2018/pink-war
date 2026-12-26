import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame,WEAPONS} from '../dist/game-logic.js';
import {createLaserFX} from '../dist/laser-fx.js';
import {trackArmorTarget} from '../dist/armor-contact.js';

test('a live laser contact follows the illustrated target and releases its mark at removal', () => {
  const gradient = {addColorStop(){}};
  const painter = new Proxy({}, {get:(_, key) =>
    key === 'createRadialGradient' ? () => gradient : () => {}});
  const savedDocument = globalThis.document;
  globalThis.document = {createElement:()=>({getContext:()=>painter})};
  const scene = new T.Scene();
  const model = new T.Mesh(new T.BoxGeometry(.8,2,.4),new T.MeshBasicMaterial());
  model.position.set(0,1,-2);
  scene.add(model);

  const game = new ArenaGame([],()=>.5);
  Object.assign(game.player, {x:0,z:0,elevation:0});
  game.weaponIndex = WEAPONS.findIndex(weapon=>weapon.id==='r9');
  game.nextWave = Infinity;
  const target = {id:34,x:0,z:-2,elevation:0,hp:500,maxHp:500,form:'synth',aimHeight:1.55,
    radius:.4,speed:0,stunnedUntil:1e9,attackTimer:100,phase:0,grounded:true};
  game.enemies = [target];
  trackArmorTarget(scene,target,model);
  const fx = createLaserFX(T,scene,{low:true});
  try {
    assert.ok(game.shoot({x:0,y:1.5,z:0},{x:0,y:0,z:-1}));
    for (let i=0;i<30 && game.bullets.length;i++) game.step(1/60,{});
    const impact = game.drainEvents().find(event=>event.type==='impact');
    assert.equal(impact.targetId,target.id);
    assert.equal(target.hitImpulse.laserZone,'torso');
    assert.ok(target.hp<target.maxHp);
    fx.impact({...impact,zone:'shield'});
    assert.equal(fx.stats().thermalMarks,0);
    fx.impact(impact);
    for (let i=0;i<20 && !fx.stats().thermalMarks;i++) fx.update([],1/60,game);
    assert.equal(fx.stats().thermalMarks,1);
    const patch = model.getObjectByName('Blindage · métal en fusion');
    assert.equal(patch.parent,model);
    fx.impact(impact);
    assert.equal(fx.stats().thermalMarks,1);
    model.removeFromParent();
    fx.update([],.05,game);
    assert.equal(fx.stats().thermalMarks,0);
    assert.equal(patch.parent,null);
  } finally {
    fx.dispose();
    model.geometry.dispose();
    model.material.dispose();
    if (savedDocument === undefined) delete globalThis.document;
    else globalThis.document = savedDocument;
  }
});
