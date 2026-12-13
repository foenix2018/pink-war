import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.webgpu.min.js';
import {createRefugeCavern} from '../dist/aegis-refuge-cavern.js';
import {COURTYARD_SHAFT,RESISTANCE_ROOMS} from '../dist/aegis-resistance-layout.js';
import {REFUGE_STATIONS,extendRefugeLayout,createRefugeTraversal} from '../dist/aegis-refuge-layout.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';

test('four rooms have clear use positions, automatic doors and a walkable terrace on the same level',()=>{
 const layout=extendRefugeLayout({stations:[],rooms:[],doors:[],colliders:[]});
 const nav=createHideoutNavigation(layout),traversal=createRefugeTraversal();
 const court=REFUGE_STATIONS.find(s=>s.id==='cour');
 for(const room of RESISTANCE_ROOMS){
  const station=REFUGE_STATIONS.find(s=>s.id===room.id);
  const door=layout.doors.find(d=>d.id==='aegis-'+room.id);
  assert.ok(door&&!door.manual);
  assert.equal(door.y,court.elevation);
  assert.ok(nav.inRoom(station,room.id));
  assert.ok(nav.free(station.x,station.z,station.elevation),room.id);
  assert.ok(nav.path(court,station)?.length,room.id);
  assert.equal(traversal.height(door.x,door.z,0,court.elevation),court.elevation);
 }
});

test('the rock shell blocks horizon rays except at the apartment and above the tree',async()=>{
 const T={...THREE,TextureLoader:class{async loadAsync(){return new THREE.Texture();}}};
 const cave=createRefugeCavern(T,{low:true});
 await cave.ready;
 cave.root.updateMatrixWorld(true);
 const rock=[];
 cave.root.traverse(o=>{if(o.isMesh&&o.material.name==='AEGIS / roche taillée')rock.push(o);});
 const ray=(from,direction)=>new T.Raycaster(new T.Vector3(...from),new T.Vector3(...direction)).intersectObjects(rock,false);
 const {x,z,treeFloor}=COURTYARD_SHAFT;
 assert.equal(ray([x,treeFloor,z],[0,1,0]).length,0);
 assert.ok(ray([x+6,treeFloor,z],[0,1,0]).length);
 for(const dir of [[1,0,0],[-1,0,0],[0,0,-1],[0,0,1]])assert.ok(ray([x,0,z],dir).length);
 assert.equal(ray([0,1.5,-11],[0,0,-1]).length,0);
 assert.ok(ray([8,1.5,-11],[0,0,-1]).length);
 assert.equal(cave.snapshot().stoneBatches,8);
 assert.ok(cave.snapshot().triangles<4000);
 assert.deepEqual(cave.snapshot().lightTarget,[x,treeFloor+.2,z]);
 cave.setCutaway(true);
 assert.equal(cave.root.getObjectByName('AEGIS / voûte et puits ouvert').parent.visible,false);
 cave.setCutaway(false);
 assert.equal(cave.root.getObjectByName('AEGIS / voûte et puits ouvert').parent.visible,true);
 cave.dispose();
});

test('the relief thickens outward and stays within the compact render budget',async()=>{
 for(const low of [false,true]){
  const cave=createRefugeCavern(THREE,{low});await cave.ready;
  const east=cave.root.getObjectByName('AEGIS / front rocheux est').geometry.getAttribute('position');
  const west=cave.root.getObjectByName('AEGIS / front rocheux ouest').geometry.getAttribute('position');
  const range=a=>Array.from({length:a.count},(_,i)=>a.getX(i));
  const A=range(east),B=range(west);
  assert.ok(Math.min(...A)>=30.299&&Math.max(...B)<=-30.299);
  assert.ok(Math.max(...A)-Math.min(...A)>2.1);
  assert.ok(Math.max(...B)-Math.min(...B)>2.1);
  assert.equal(cave.snapshot().stoneBatches,8);
  assert.ok(cave.snapshot().triangles<(low?4000:6400));
  cave.dispose();
 }
});
