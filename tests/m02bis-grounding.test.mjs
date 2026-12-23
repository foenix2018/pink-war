import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {m02GroundShadowSurface,m02BodyShadow,createM02Grounding} from '../dist/m02bis-grounding.js';
import {getShadowMode,setShadowMode} from '../dist/shadow-options.js';
import {shadowReachWeight} from '../dist/shadow-reach-policy.js';

// Les ombres du mobilier et des murs sont calculées dans Blender avec la lumière du décor : il ne reste ici que les personnages.
test('les appuis suivent la chaussée, les trottoirs et les deux niveaux sous une passerelle',()=>{
 assert.equal(m02GroundShadowSurface(10,30,.18),.012);
 assert.equal(m02GroundShadowSurface(10,30,.01),0);
 assert.equal(m02GroundShadowSurface(20,85,.18),0);
 assert.equal(m02GroundShadowSurface(0,-18,.18),0);
 assert.equal(m02GroundShadowSurface(0,-18,12.11),12);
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
test('realistic and soft are distinct; off clears the pool and restore works without moving',()=>{
 const initial=getShadowMode(),scene=new T.Scene(),contacts=createM02Grounding(T,scene);
 try{
  setShadowMode('realistic');
  const p={x:21,z:85,elevation:0},foe={x:19,z:85,elevation:0,hp:10};
  contacts.update(p,[foe],1);
  assert.equal(contacts.stats().actors,2);
  for(const mesh of scene.children)assert.equal(mesh.material.userData.pwShadowOverlay,true);
  const strong=scene.children[0].material.opacity;
  setShadowMode('soft');contacts.update(p,[foe],1.2);
  assert.ok(scene.children[0].material.opacity<strong);
  setShadowMode('off');contacts.update(p,[],1.4);
  assert.equal(contacts.stats().actors,0);
  setShadowMode('realistic');contacts.update(p,[],1.5);
  assert.equal(contacts.stats().actors,1);
  assert.ok(contacts.stats().actors<=contacts.stats().budget);
 }finally{contacts.dispose();setShadowMode(initial);}
});
test('shadow receiver falls off from 15 metres and reaches zero at 20',()=>{
 assert.equal(shadowReachWeight(15),1);
 assert.equal(shadowReachWeight(17.5),.5);
 assert.equal(shadowReachWeight(20),0);
 assert.equal(shadowReachWeight(23),0);
});
