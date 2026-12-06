import test from 'node:test';
import assert from 'node:assert/strict';
import {REFUGE,cover,createRefuge,moveRefuge} from '../dist/m20r-refuge-plan.js';
import {GALLERY as G,GALLERY_FIXTURES} from '../dist/m20r-gallery-plan.js';

const advance=(p,x,z,s)=>{
 for(let i=0;i<1800;i++){
  const d=Math.hypot(x-p.x,z-p.z);if(d<.13)break;
  moveRefuge(p,(x-p.x)/d*.052,(z-p.z)/d*.052,s.open,s.galleryOpen);
 }
};
test('old refuge save joins the gallery without a seam, and stays clear of equipment',()=>{
 const s=createRefuge(3),p={x:REFUGE.finish.x,z:REFUGE.finish.z};
 for(let z=-22;z>-59;z-=.12)assert.ok(cover(1.55,z));
 advance(p,1.55,-33,s);assert.ok(p.z<-32.70);
 const pump=GALLERY_FIXTURES[0];advance(p,1.55,pump.z,s);advance(p,pump.x,pump.z,s);
 assert.ok(p.x>pump.x+pump.hx);
 assert.equal(s.stage,3);
});
test('restore power, wait for the real interlock, then open the moving gallery gate',()=>{
 const s=createRefuge(3),p={x:REFUGE.finish.x,z:REFUGE.finish.z};
 assert.equal(s.interact(G.release),false);
 advance(p,1.55,-41.60,s);advance(p,5.25,G.breaker.z,s);
 assert.ok(s.interact(p));assert.equal(s.powered,false);assert.equal(s.interact(G.release),false);
 for(let i=0;i<80;i++)s.tick(.025);
 assert.equal(s.powered,true);
 advance(p,2.4,-45,s);advance(p,4.35,G.release.z,s);assert.ok(s.interact(p));
 advance(p,1.55,-58.63,s);advance(p,1.55,-65,s);assert.ok(p.z>G.gate.z);
 for(let i=0;i<110;i++)s.tick(.025);
 assert.ok(s.galleryOpen);
 advance(p,G.checkpoint.x,G.checkpoint.z,s);assert.ok(s.interact(p));assert.equal(s.stage,6);
 const saved=createRefuge(s.stage);assert.ok(saved.open&&saved.galleryOpen&&saved.powered);
});
