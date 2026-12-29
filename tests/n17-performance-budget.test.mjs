import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m17-layout.js';
import {ROAD,createReliefProgress} from '../dist/m17-relief-local.js';
import {installN17GroundIndex,mountN17RenderBudget} from '../dist/n17-performance-budget.js';
import {tileM15Terrain} from '../dist/n15-performance-budget.js';

test('city ground queries are exact everywhere, including moving PWEIS barrier and removed aid crate',()=>{
 const relief=createReliefProgress(),traversal=L.createTraversal();
 const boxes=[...L.buildCollisions(),relief.barrierBox(),relief.kitBox()];
 const original=new ArenaGame(boxes,()=>.5,traversal,'ghju'),optimized=new ArenaGame(boxes,()=>.5,traversal,'ghju');
 const optimization=installN17GroundIndex(optimized);
 let count=0;
 function compare(x,z,h){assert.equal(optimized.groundHeight(x,z,h),original.groundHeight(x,z,h),JSON.stringify({x,z,h}));count++;}
 // Every authored collider, its edges, and every zone's intended approach.
 for(const b of boxes)for(const dx of [-b.hx,0,b.hx])for(const dz of [-b.hz,0,b.hz])for(const h of [L.Y,b.y+b.height,b.y+b.height+.1])compare(b.x+dx,b.z+dz,h);
 for(const p of L.ROUTE)for(const dx of [-2,0,2])for(const dz of [-2,0,2])compare(p[0]+dx,p[2]+dz,p[1]);
 const moving=boxes.find(b=>b.id==='pweis-relief-barrier');
 for(let i=0;i<20;i++){moving.x=ROAD.x+(ROAD.parkX-ROAD.x)*i/19;for(const dx of [-1.56,0,1.56])compare(moving.x+dx,moving.z,moving.y+moving.height);}
 // An actual replacement on the next story beat must invalidate the old query set.
 const next=boxes.filter(b=>b.id!=='pweis-relief-kit');original.replaceObstacles(next);optimized.replaceObstacles(next);
 compare(-138.95,53.35,12.43);
 const stats=optimization.stats();assert.ok(count>12000);assert.ok(stats.candidates<stats.linear*.04,JSON.stringify(stats));assert.equal(stats.moving,1);
 optimization.dispose();assert.equal(optimized.localObstacleCandidates,undefined);
});

test('terrain tiles preserve every original triangle index, attribute, material and source layer',()=>{
 const root=new T.Group(),g=new T.PlaneGeometry(200,200,40,40).rotateX(-Math.PI/2),mat=new T.MeshStandardMaterial({color:0x663333});
 const source=new T.Mesh(g,mat);source.name='Massif / terrain continu';root.add(source);
 const original=Array.from(g.index.array);
 const pack=tileM15Terrain(T,root,{cell:32,name:source.name,prefix:'N17'});
 assert.ok(pack.tiles.length>8);assert.equal(pack.stats().triangles,original.length/3);
 for(const tile of pack.tiles){assert.equal(tile.material,mat);assert.equal(tile.geometry.attributes.position,g.attributes.position);assert.equal(tile.geometry.attributes.normal,g.attributes.normal);assert.equal(tile.geometry.attributes.uv,g.attributes.uv);assert.equal(tile.userData.noCeilingCollision,true);}
 const triKeys=a=>{let keys=[];for(let i=0;i<a.length;i+=3)keys.push(a.slice(i,i+3).join(','));return keys.sort();}
 assert.deepEqual(triKeys(pack.tiles.flatMap(x=>Array.from(x.geometry.index.array))),triKeys(original));
 assert.equal(source.layers.mask,0);assert.equal(source.visible,true);
 pack.dispose();assert.equal(source.layers.mask,1);assert.equal(root.children.length,1);
});

test('concealed FPS body skips pose, visible TPS and tracked XR are never throttled; reveal snaps once',async()=>{
 const {createN17HeroPoseGate}=await import('../dist/n17-performance-budget.js');
 const gate=createN17HeroPoseGate();
 assert.deepEqual(gate.sample({view:'third',visible:true}),{evaluate:true,snap:false});
 for(let i=0;i<120;i++)assert.deepEqual(gate.sample({view:'fps',visible:false}),{evaluate:false,snap:false});
 assert.deepEqual(gate.sample({view:'third',visible:true}),{evaluate:true,snap:true});
 assert.deepEqual(gate.sample({view:'third',visible:true}),{evaluate:true,snap:false});
 assert.deepEqual(gate.sample({view:'fps',visible:false,tracked:true}),{evaluate:true,snap:false});
 assert.deepEqual(gate.sample({view:'fps',visible:true}),{evaluate:true,snap:false},'visible body is never throttled');
 gate.sample({view:'fps',visible:false});assert.deepEqual(gate.sample({view:'fps',visible:false,tracked:true}),{evaluate:true,snap:true});
 assert.deepEqual(gate.stats(),{hidden:false,skipped:121,evaluated:6,resumed:2});
 gate.sample({view:'fps',visible:false});gate.reset();
 assert.deepEqual(gate.sample({view:'third',visible:true}),{evaluate:true,snap:false},'new rig does not inherit stale reveal');
});
