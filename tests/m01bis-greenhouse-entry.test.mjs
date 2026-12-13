import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {attachGreenhouseEntrance} from '../dist/m01bis-greenhouse-entry.js';
import {moveStation,stepStation,LIFT_X} from '../dist/m01bis-world.js';
const ray=(g,p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far).intersectObject(g,true);
test('the greenhouse gets a fixed, glazed return and frame without new shapes in the path',()=>{
 for(const low of [false,true]){
  const parent=new T.Group(),g=attachGreenhouseEntrance(T,parent,{low});parent.updateMatrixWorld(true);
  assert.equal(g.children.length,4);
  const glazing=g.getObjectByName('Pignon vitré de la serre');
  assert.ok(glazing.material.transparent);
  for(const x of [114.87,118.16,119.44,122.25]){
   const h=ray(g,[x,5.25,-42.29],[0,0,1],1.3).find(i=>i.object===glazing);
   assert.ok(h,[x]);assert.ok(Math.abs(h.point.z+41.52)<.02);
  }
  for(const x of [118.09,119.15,120.24])for(const y of [.27,1.66,2.77]){
   assert.deepEqual(ray(g,[x,y,-42.26],[0,0,1],2),[]);
   assert.deepEqual(ray(g,[x,y,-40.26],[0,0,-1],2),[]);
  }
  const header=ray(g,[119.15,2.44,-41.86],[0,1,0],1.5)[0];
  assert.ok(header&&header.point.y>=3.27);
  const budget=g.children.reduce((sum,o)=>sum+o.geometry.attributes.position.count/3,0);
  assert.ok(budget<(low?3500:4500),budget);
 }
});
test('from Archives to greenhouse and lift cabin, the same openings and objectives remain usable',()=>{
 const old=Array(8).fill(true),p={x:119.15,z:-42.69};
 const go=(x,z,gate=false)=>moveStation(p,x-p.x,z-p.z,...old,true,gate);
 go(119.15,-39.4);assert.ok(Math.abs(p.z+39.4)<.02);assert.equal(stepStation(24,p),25);
 go(119.15,-42.69);assert.ok(Math.abs(p.z+42.69)<.02);
 go(119.15,-39.4);go(119.48,-20.3);go(118.61,-19.35);
 assert.equal(stepStation(25,p,true),26);
 go(LIFT_X,-19.35);go(LIFT_X,-16.6);assert.ok(p.z<-18.5);
 go(LIFT_X,-16.6,true);assert.equal(stepStation(26,p),27);
});
