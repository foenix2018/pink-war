import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame,segmentBox} from '../dist/game-logic.js';
import {HELIX_VIGIE as S,HELIX_VIGIE_POST as POST} from '../dist/m10-esplanade-camera-site.js';
import {createHelixVigie,helixVigieSees} from '../dist/m10-esplanade-camera.js';
import {buildCollisions,createTraversal,INTERACTIONS,ENCOUNTERS,WALKTHROUGH} from '../dist/m10-layout.js';

test('HELIX Vigie is grounded and collidable, clear of the route, console and existing patrol',()=>{
 const t=createTraversal(),boxes=buildCollisions(),console=INTERACTIONS.find(i=>i.id==='esplanade');
 assert.equal(t.height(S.x,S.z),0);assert.ok(boxes.includes(POST));
 assert.ok(Math.hypot(console.x-S.x,console.z-S.z)>3.5);
 assert.deepEqual(ENCOUNTERS.esplanade.map(({form})=>form),['stalker','se04','sentinel','probe','stalker','probe']);
 assert.ok(ENCOUNTERS.esplanade.every(({x,z})=>Math.hypot(x-S.x,z-S.z)>3.5));
 assert.ok(WALKTHROUGH.every(p=>Math.hypot(p.x-S.x,p.z-S.z)>1));
 assert.equal(boxes.filter(b=>b!==POST&&b.y<2.6&&b.y+b.height>.01&&Math.abs(b.x-S.x)<b.hx+.35&&Math.abs(b.z-S.z)<b.hz+.35).length,0);
 assert.ok(segmentBox({x:29,y:.6,z:52},{x:31,y:.6,z:52},POST)!==null);
});

test('Vigie lazily loads, respects walls, can be destroyed and shuts off intact after the esplanade',()=>{
 const scene=new T.Scene(),warnings=[],g=new ArenaGame(buildCollisions(),()=>.5,createTraversal());
 g.reset();const cam=createHelixVigie(T,scene,{notice:s=>warnings.push(s)});
 Object.assign(g.player,{x:0,z:78,elevation:0});cam.update(g,'access');assert.equal(scene.children.length,0);
 Object.assign(g.player,{x:26.4,z:50.6,elevation:0});cam.update(g,'access');
 assert.equal(cam.snapshot().network,false);assert.ok(cam.snapshot().batches>0);
 assert.equal(helixVigieSees({...g,blocked:()=>true}),false);
 cam.update(g,'esplanade');assert.equal(cam.snapshot().detected,true);
 assert.match(warnings[0],/REPÉRÉE/);assert.equal(g.bullets.length,0);
 const a={x:26.4,y:1.75,z:50.6},b={x:31,y:2.37,z:52.54};
 assert.equal(cam.hitbox(a,b,.2),null);assert.ok(cam.hitbox(a,b,1));
 assert.ok(cam.impact(g));assert.ok(cam.impact(g));assert.ok(!cam.impact(g));
 cam.update(g,'esplanade');assert.equal(cam.snapshot().health,0);assert.equal(cam.snapshot().network,false);
 assert.equal(cam.hitbox(a,b,1),null);
 cam.reset();cam.update(g,'security');assert.equal(cam.snapshot().health,2);assert.equal(cam.snapshot().network,false);
 cam.dispose();assert.equal(scene.children.length,0);
});
