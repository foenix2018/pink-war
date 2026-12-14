import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {CAVE,POOL,waterY,groundHeight} from '../dist/foret.js';
import {caveServicePlan,buildM07CaveService,caveWalkDeck,buildM07RelayRun} from '../dist/m07-cave-service.js';
function make(){
 const y=waterY(POOL.z)+.55,curve=new T.CatmullRomCurve3(CAVE.map(([x,z],i)=>new T.Vector3(x,y+1.9-i*.15,z)));
 const tube=new T.Mesh(new T.TubeGeometry(curve,48,2.3,12,false),new T.MeshStandardMaterial({side:T.BackSide}));
 return {y,curve,tube};
}
test('gallery fixtures and cable follow the actual 3D rock, clear of the centreline',()=>{
 const {y,curve,tube}=make(),m=caveServicePlan(T,tube,curve,y);
 assert.equal(m.lamps.length,4);assert.ok(m.runners.length>=8);
 for(const a of [...m.lamps,...m.runners]){
  assert.ok(a.distance>=1.78&&a.distance<3.10);
  assert.ok(Math.abs(a.contact.distanceTo(a.lamp)-.23)<1e-10);
  assert.ok(Math.hypot(a.lamp.x-a.center.x,a.lamp.z-a.center.z)>1.5);
 }
 assert.equal(m.gratings.length,2);
 for(const pad of m.gratings)assert.equal(groundHeight(pad.p.x,pad.p.z),y);
});
test('service lighting is local and one spotlight; the floor strips do not alter collisions',()=>{
 const {y,curve,tube}=make(),scene=new T.Scene(),group=buildM07CaveService(T,scene,tube,curve,y,{low:true});
 assert.equal(group.stats.fittings,4);assert.equal(group.stats.gratings,2);
 assert.ok(group.stats.batches<=5&&group.stats.triangles<3050);
 let count=0;scene.traverse(o=>{if(o.isSpotLight)count++;});assert.equal(count,1);
 const lamp=group.plan.lamps[1],p=lamp.center;
 group.update(1,{x:p.x,z:p.z},true);assert.ok(group.spot.intensity>10);
 assert.ok(group.spot.position.distanceTo(lamp.lamp)<.0001);
 group.update(1,{x:p.x,z:p.z},false);assert.equal(group.spot.intensity,0);
 group.update(1,{x:2,z:5},true);assert.equal(group.spot.intensity,0);
});

test('the new visible mineral floor connects the grates at the already-playable level',()=>{
 const {y,curve,tube}=make();tube.updateMatrixWorld(true);
 const g=caveWalkDeck(T,tube,curve,y,{low:true}),p=g.attributes.position;
 assert.ok(p.count>300);
 for(let i=0;i<p.count;i++)assert.ok(Math.abs(p.getY(i)-y)<.03);
 assert.ok(g.attributes.normal.array.every(Number.isFinite));
});
test('the relay cable ends in the actual vault and the task lamps sit beside the rack',()=>{
 const scene=new T.Scene(),vault=new T.Mesh(new T.SphereGeometry(6.7,28,16),new T.MeshStandardMaterial({side:T.BackSide}));
 const ch={x:55.5,z:-91};vault.position.set(ch.x,1.2,ch.z);scene.add(vault);
 const relay=buildM07RelayRun(T,scene,vault,ch,0,{low:true});
 assert.equal(relay.mounted,true);assert.ok(relay.triangles<700);
 assert.ok(relay.glowAt.y>2.2&&relay.glowAt.y<2.4);
 assert.ok(Math.abs(relay.glowAt.x-ch.x-2.41)<1e-8);
});
