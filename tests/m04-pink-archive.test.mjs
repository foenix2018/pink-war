import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m04bis-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {traceShotCollider} from '../dist/world-collision.js';
import {getShadowMode,setShadowMode} from '../dist/shadow-options.js';
import {ARCHIVE_FURNITURE,paintArchiveDesk,paintArchiveShelf,mountArchiveWorkLight} from '../dist/m04-pink-archive.js';

test('console interaction and footwell stay clear while the desk plate and drawers stop shots',()=>{
 const shapes=L.buildCollisions({open:L.DOORS.map(d=>d.id)}),desk=shapes.find(o=>o.kind==='console');
 assert.deepEqual([desk.x,desk.z,desk.hx,desk.hz],[0,-77.6,2,.5]);
 const game=new ArenaGame(shapes,()=>.5,L.createTraversal(),'ghju'),it=L.INTERACTIONS.find(e=>e.id==='console');
 assert.deepEqual([it.x,it.z,it.log],[0,-75.6,'journal-reacteur']);
 assert.equal(game.blocked({x:0,y:1.55,z:-74.62},{x:0,y:1.55,z:-75.6}),false);
 const check=(x,y)=>traceShotCollider({x,y,z:-75},{x,y,z:-79},desk);
 assert.equal(check(0,.52),null);
 assert.ok(check(0,.94)); assert.ok(check(-1.11,.5)); assert.ok(check(.23,1.23)); assert.equal(check(0,1.62),null);
});
test('single task light aims at the folio and is inactive outside the archive',()=>{
 const parent=new T.Group(),fx=mountArchiveWorkLight(T,parent);
 const spot=parent.getObjectByName('JANUS · lampe de lecture archive');
 assert.ok(spot&&spot.isSpotLight&&!spot.castShadow);
 const {folio}=ARCHIVE_FURNITURE;
 assert.deepEqual(spot.target.position.toArray(),[folio.x,folio.y,folio.z]);
 fx.update({position:{x:1,y:1.8,z:-75.6}},{x:1,z:-75.6,elevation:0});assert.equal(spot.visible,true);
 fx.update({position:{x:1,y:7.8,z:-75.6}},{x:1,z:-75.6,elevation:0});assert.equal(spot.visible,false);
 fx.update({position:{x:35,y:1.8,z:-67}},{x:35,z:-67,elevation:0});assert.equal(spot.visible,false);
 fx.dispose();assert.equal(parent.children.length,0);
});
test('workbench and shelf use a bounded static geometry budget, with contact shadows bound to options',()=>{
 const pieces=[];
 const opts={b:(...args)=>pieces.push(args),pipe:(...args)=>pieces.push(args),M:new Proxy({},{get:(_,key)=>key}),low:true,top:'top'};
 paintArchiveDesk(opts);paintArchiveShelf(opts,ARCHIVE_FURNITURE.shelf.x,ARCHIVE_FURNITURE.shelf.z);
 assert.ok(pieces.length<230&&pieces.length>60);
 assert.equal(pieces.filter(([mat])=>mat==='amber').length,2);
 const previous=getShadowMode(),parent=new T.Group(),fx=mountArchiveWorkLight(T,parent),camera={position:{x:0,y:1.6,z:-75.6}},player={x:0,z:-75.6,elevation:0};
 try{
  setShadowMode('realistic');fx.update(camera,player);
  const c=parent.getObjectByName('JANUS · ombres du bureau et du rayonnage');assert.ok(c.count>=7);
  const opacity=c.material.opacity;
  setShadowMode('soft');fx.update(camera,player);assert.ok(c.material.opacity<opacity);
  setShadowMode('off');fx.update(camera,player);assert.equal(c.visible,false);assert.equal(c.count,0);
 }finally{setShadowMode(previous);fx.dispose();}
});
