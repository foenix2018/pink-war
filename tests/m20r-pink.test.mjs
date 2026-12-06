import test from 'node:test';
import assert from 'node:assert/strict';
import {cover,createRefuge,moveRefuge} from '../dist/m20r-refuge-plan.js';
import {RELAY} from '../dist/m20r-relay-plan.js';
import {PINK as P} from '../dist/m20r-pink-plan.js';
const walk=(p,x,z,s)=>{
 for(let i=0;i<2200;i++){
  const d=Math.hypot(x-p.x,z-p.z);if(d<.15)break;
  moveRefuge(p,(x-p.x)/d*.052,(z-p.z)/d*.052,s.open,s.galleryOpen,s.relayOpen,s.pinkOpen);
 }
};
test('existing relay checkpoint reaches the new two-station laboratory on one deck',()=>{
 const s=createRefuge(9),p={x:RELAY.checkpoint.x,z:RELAY.checkpoint.z};
 for(let z=-118;z>-157;z-=.11)assert.ok(cover(1.55,z));
 assert.ok(s.relayOpen);walk(p,1.55,-141.48,s);assert.ok(p.z<-141.25);
 const bay=P.stations[0];walk(p,bay.x,-141.48,s);assert.ok(p.x>bay.x+bay.rx);
 assert.equal(s.stage,9);
});
test('both stations must finish calibrating before the physically gated archives threshold opens',()=>{
 const s=createRefuge(9),p={x:RELAY.checkpoint.x,z:RELAY.checkpoint.z};
 assert.equal(s.interact(P.blueConsole),false);
 walk(p,1.55,-135.30,s);walk(p,-2.36,P.pinkConsole.z,s);
 assert.ok(s.interact(p));assert.equal(s.interact(P.blueConsole),false);
 for(let i=0;i<95;i++)s.tick(.025);
 walk(p,1.55,-135.10,s);walk(p,5.31,P.blueConsole.z,s);
 assert.ok(s.interact(p));assert.equal(s.interact(P.release),false);
 for(let i=0;i<95;i++)s.tick(.025);
 assert.equal(s.pinkReady,true);
 walk(p,1.55,-139.7,s);walk(p,1.55,-153.4,s);walk(p,3.38,P.release.z,s);assert.ok(s.interact(p));
 walk(p,1.55,-156.6,s);walk(p,1.55,-164.2,s);assert.ok(p.z>P.gate.z);
 for(let i=0;i<130;i++)s.tick(.025);
 walk(p,P.checkpoint.x,P.checkpoint.z,s);assert.ok(s.interact(p));
 assert.equal(s.stage,13);
 const loaded=createRefuge(13);assert.ok(loaded.relayOpen&&loaded.galleryOpen&&loaded.pinkOpen&&loaded.pinkReady);
});
