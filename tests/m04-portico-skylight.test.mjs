import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m04bis-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {porticoLightPlan,PORTICO_ROOF_LIGHT,PORTICO_CUBBIES} from '../dist/m04-portico-skylight.js';
import {mountDaylightBays,daylightBoxHits} from '../dist/campaign-aperture-daylight.js';
const Sun=[-34,62,20],o=L.buildCollisions({open:L.DOORS.map(d=>d.id)}),h=PORTICO_ROOF_LIGHT;
const game=new ArenaGame(o,()=>.5,L.createTraversal(),'ghju');

test('west roof panels are physically absent only within the new glazed opening',()=>{
 const cast=(x,z)=>game.blockedByShot({x,y:17,z},{x,y:20,z});
 const midX=(h.x1+h.x2)/2,midZ=(h.z1+h.z2)/2;
 assert.equal(cast(midX,midZ),false);
 for(const [x,z] of [[h.x1-.54,midZ],[h.x2+.61,midZ],[midX,h.z1-.72],[midX,h.z2+.65]])assert.equal(cast(x,z),true);
 assert.equal(cast(0,-64),false,'the original opening above the reactor stays open');
});
test('both skylight sections project along the actual sun vector onto the walkable deck',()=>{
 const [bay]=porticoLightPlan(Sun,o);assert.equal(bay.panes.length,2);
 for(const pane of bay.panes)for(const [i,p] of pane.source.entries()){
  const [x,y,z]=pane.footprint[i],d=y-p[1];
  assert.ok(Math.abs((x-p[0])/(d/Sun[1])-Sun[0])<1e-8);
  assert.ok(Math.abs((z-p[2])/(d/Sun[1])-Sun[2])<1e-8);
  assert.equal(L.createTraversal().height(x,z,0,6.1),6);
  assert.equal(o.filter(o=>o.kind==='containment-roof'||o.kind==='portico-skylight-trimmer').some(o=>daylightBoxHits([p[0],p[1]+.5,p[2]],p,o)),false);
 }
 assert.deepEqual(porticoLightPlan([0,-1,0],o),[],'no synthetic sunlight with sky light below the horizon');
 const shutter={x:bay.p[0]-.5,y:7,z:bay.p[2]+.3,hx:5,hz:5,height:1};
 assert.deepEqual(porticoLightPlan(Sun,[...o,shutter]),[]);
});
test('sun volume uses one proximity-limited world-space effect and never places a new light',()=>{
 const anchor=new T.Group(),camera=new T.PerspectiveCamera(),bays=porticoLightPlan(Sun,o);
 const fx=mountDaylightBays(T,anchor,bays,{low:true,sunDirection:Sun,maxActive:1,radius:27});
 camera.position.set(6,7.67,-92);camera.updateMatrixWorld();fx.update(camera);
 assert.deepEqual(fx.stats(),{bays:1,active:1});assert.equal(anchor.children.length,1);
 assert.ok(anchor.children[0].children.every(o=>o.isMesh&&!o.isLight));
 camera.position.set(39,7.67,-92);camera.updateMatrixWorld();fx.update(camera);
 assert.equal(fx.stats().active,0);
 fx.dispose();assert.equal(anchor.children.length,0);
});
test('stabilizer and walkway remain clear of the service cabinets',()=>{
 const it=L.INTERACTIONS.find(e=>e.id==='stab-3');
 for(const cab of PORTICO_CUBBIES){
  assert.ok(cab.y===6&&L.createTraversal().height(cab.x,cab.z,0,6.1)===6);
  assert.ok(Math.hypot(cab.x-it.x,cab.z-it.z)>it.radius+cab.hx);
 }
 assert.equal(game.blocked({x:19,y:7.55,z:-91},{x:2.1,y:7.55,z:-91}),false);
});
