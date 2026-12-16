import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {M02_GROUNDING_SECTORS,m02GroundShadowSurface,m02FixtureShadow,m02FixtureProjection,m02BodyShadow,createM02Grounding} from '../dist/m02bis-grounding.js';
import {getShadowMode,setShadowMode} from '../dist/shadow-options.js';
import {shadowReachWeight} from '../dist/shadow-reach-policy.js';

test('all eight sectors contribute real fixture footprints, including clinic wheels and radio feet',()=>{
 assert.equal(Object.keys(M02_GROUNDING_SECTORS).length,8);
 for(const [sector,boxes] of Object.entries(M02_GROUNDING_SECTORS)){
  assert.ok(boxes.length>=(sector==='transit'?6:7),sector);
  const shadows=boxes.map(b=>m02FixtureShadow(b)).filter(Boolean);
  if(sector==='transit'){
   assert.deepEqual(shadows.map(b=>[b.x,b.z]),[[9.63,-54.1],[-10.28,-50.75]]);
   assert.ok(!boxes.some(b=>b.z===-58.59||b.z===-60.66),'aucune ombre de socle pour le pupitre mural');
  }else assert.ok(shadows.length>=3,sector);
 }
 assert.equal(M02_GROUNDING_SECTORS.arrival.filter(b=>b.height===.22).length,24);
 assert.equal(M02_GROUNDING_SECTORS.radio.filter(b=>b.height===.22).length,8);
});
test('grounding uses curb and treatment slab top, and distinguishes both floors at a bridge',()=>{
 assert.equal(m02GroundShadowSurface(10,30,.18),.053);
 assert.equal(m02GroundShadowSurface(10,-53,.2),.043);
 assert.equal(m02GroundShadowSurface(10,30,.03),0);
 assert.equal(m02GroundShadowSurface(-5,53,.18),.055);
 assert.equal(m02GroundShadowSurface(0,-18,.18),0);
 assert.equal(m02GroundShadowSurface(0,-18,12.11),12.003);
 const lamp=m02FixtureShadow({x:9.41,z:36.8,hx:.13,hz:.13,height:4.8});
 assert.ok(Math.abs(lamp.y-.067)<1e-8);
});
test('a nearby ceiling lamp projects away from itself and not across a raised curb',()=>{
 const bench={x:22,z:86,hx:.75,hz:.55,height:1};
 const l=m02FixtureProjection(bench,{x:20,z:86,y:3});
 const r=m02FixtureProjection(bench,{x:24,z:86,y:3});
 assert.ok(l.x>bench.x&&r.x<bench.x);
 assert.ok(l.w>bench.hx*2);
 assert.equal(m02FixtureProjection({...bench,x:8,z:30},{x:11,z:30,y:4}),null);
 assert.equal(m02FixtureProjection({...bench,kind:'wall'},{x:20,z:86,y:3}),null);
});
test('actor contact is local to the deck and is not drawn under jumping, arriving or dead targets',()=>{
 const body={x:1,z:-18,elevation:0};
 assert.ok(m02BodyShadow(body).y<.1);
 assert.ok(m02BodyShadow({...body,elevation:12}).y>12);
 assert.equal(m02BodyShadow({...body,elevation:12.9}),null);
 assert.equal(m02BodyShadow({...body,hp:0}),null);
 assert.equal(m02BodyShadow({...body,pendingArrival:true}),null);
 assert.ok(m02BodyShadow({...body,elite:true}).w>m02BodyShadow(body).w);
});
test('realistic and soft are distinct; off clears both pools and restore works without moving',()=>{
 const initial=getShadowMode(),scene=new T.Scene(),contacts=createM02Grounding(T,scene);
 try{
  setShadowMode('realistic');
  const p={x:21,z:85,elevation:0},foe={x:19,z:85,elevation:0,hp:10};
  contacts.update(p,[foe],1,2);
  assert.ok(contacts.stats().fixtures>=18);
  assert.equal(contacts.stats().actors,2);
  for(const mesh of scene.children)assert.equal(mesh.material.userData.pwShadowOverlay,true);
  const strong=scene.children[0].material.opacity;
  setShadowMode('soft');contacts.update(p,[foe],1.2,2);
  assert.ok(scene.children[0].material.opacity<strong);
  setShadowMode('off');contacts.update(p,[],1.4,2);
  assert.equal(contacts.stats().fixtures,0);
  assert.equal(contacts.stats().actors,0);
  setShadowMode('realistic');contacts.update(p,[],1.5,2);
  assert.ok(contacts.stats().fixtures>=18);
  assert.equal(contacts.stats().actors,1);
  assert.ok(contacts.stats().fixtures<=contacts.stats().budget[0]);
 }finally{contacts.dispose();setShadowMode(initial);}
});
test('shadow receiver falls off from 15 metres and reaches zero at 20',()=>{
 assert.equal(shadowReachWeight(15),1);
 assert.equal(shadowReachWeight(17.5),.5);
 assert.equal(shadowReachWeight(20),0);
 assert.equal(shadowReachWeight(23),0);
});
