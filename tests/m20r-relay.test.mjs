import test from 'node:test';
import assert from 'node:assert/strict';
import {cover,createRefuge,moveRefuge} from '../dist/m20r-refuge-plan.js';
import {GALLERY} from '../dist/m20r-gallery-plan.js';
import {RELAY as R,RELAY_FIXTURES} from '../dist/m20r-relay-plan.js';

const advance=(p,x,z,s)=>{
 for(let i=0;i<2000;i++){
  const d=Math.hypot(x-p.x,z-p.z);if(d<.12)break;
  moveRefuge(p,(x-p.x)/d*.051,(z-p.z)/d*.051,s.open,s.galleryOpen,s.relayOpen);
 }
};
test('legacy gallery checkpoint enters the relay across continuous floor, without passing through the turbine',()=>{
 const s=createRefuge(6),p={x:GALLERY.checkpoint.x,z:GALLERY.checkpoint.z};
 for(let z=-65;z>-108;z-=.12)assert.ok(cover(1.55,z));
 assert.ok(s.galleryOpen);advance(p,1.55,-88.50,s);assert.ok(p.z<-88.2);
 const t=RELAY_FIXTURES[0];advance(p,t.x,-88.50,s);
 assert.ok(p.x>t.x+t.hx);
 assert.equal(s.stage,6);
});
test('stabilization interlocks the physical outlet and restores the independent checkpoint',()=>{
 const p={x:1.55,z:-65.10},s=createRefuge(6);
 assert.equal(s.interact(R.channel),false);
 advance(p,1.55,-88.1,s);advance(p,-1.45,-90.32,s);
 assert.ok(s.interact(p));
 assert.equal(s.relayReady,false);assert.equal(s.interact(R.channel),false);
 for(let i=0;i<130;i++)s.tick(.025);
 assert.equal(s.relayReady,true);
 advance(p,2.1,-97.5,s);advance(p,4.7,R.channel.z,s);assert.ok(s.interact(p));
 advance(p,1.55,-108.9,s);advance(p,1.55,-115,s);assert.ok(p.z>R.gate.z);
 for(let i=0;i<125;i++)s.tick(.025);
 advance(p,R.checkpoint.x,R.checkpoint.z,s);assert.ok(s.interact(p));
 assert.equal(s.stage,9);
 const saved=createRefuge(9);assert.ok(saved.relayReady&&saved.relayOpen&&saved.galleryOpen);
});
