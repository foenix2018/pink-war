import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {attachWestPerimeter,attachGroundedHorizon,WEST_TOWERS,WEST_CURTAIN,HORIZON_GROUNDS} from '../dist/m01bis-perimeter.js';
import {canOccupy,moveStation} from '../dist/m01bis-world.js';

test('le fond rejoint les fondations de Vesper sans couvrir le parcours jouable',()=>{
 const parent=new T.Group();
 for(const sector of ['west','bridge']){
  const g=attachGroundedHorizon(T,parent,sector);parent.updateMatrixWorld(true);
  const b=new T.Box3().setFromObject(g);
  assert.ok(b.max.y>=0&&b.min.y<-.50);
  if(sector==='west'){
   for(const [x,z] of [[12,-114],[46.8,-122.1],[74.9,-135]])assert.ok(b.containsPoint(new T.Vector3(x,0,z)));
   assert.ok(b.max.z<-100);
  }else{
   for(const [x,z] of [[98,-117],[118,-81],[123,-56]])assert.ok(b.containsPoint(new T.Vector3(x,0,z)));
   assert.ok(b.min.x>88);
  }
  assert.ok(HORIZON_GROUNDS[sector]);
 }
});
test('les quatre tours ont leurs fondations et les murs laissent les deux accès libres',()=>{
 for(const low of [false,true]){
  const world=new T.Group(),model=attachWestPerimeter(T,world,{low});world.updateMatrixWorld(true);
  const volumes={};
  for(const s of WEST_TOWERS){
   const o=model.getObjectByName('Tour · '+s.id);
   const b=new T.Box3().setFromObject(o);
   assert.ok(b.min.y<0&&b.max.y>s.h&&b.max.y<s.h+1);
   assert.ok(b.max.z<-97.6||b.max.x<17);
  }
  for(const s of WEST_CURTAIN){
   const b=new T.Box3().setFromObject(model.getObjectByName('Mur · '+s.id));
   assert.ok(b.min.y<0&&b.max.y>s.h);volumes[s.id]=b;
  }
  assert.ok(volumes['est arrière'].max.z<-88.95&&volumes['est avant'].min.z>-85.65);
  assert.ok(volumes['retour vitrine'].max.x<21.1&&volumes['retour sas'].min.x>35);
  let calls=0,spots=0,tri=0;
  model.traverse(o=>{if(o.isMesh){calls++;tri+=o.geometry.attributes.position.count/3;}if(o.isLight)spots++;});
  assert.ok(calls<=22&&spots===0);assert.ok(tri<10500,tri);
 }
 const p={x:28.14,z:-75.5};
 for(const [x,z] of [[28.14,-77.7],[36.80,-80.2],[38.50,-85.35],[41.80,-87.42],[50.92,-87.32],[55.80,-87.32]]){
  moveStation(p,x-p.x,z-p.z,true,true,true,true,true);
  assert.ok(Math.hypot(p.x-x,p.z-z)<.15,JSON.stringify(p));
 }
 assert.equal(canOccupy(44.50,-76.81,.29,true,true,true,true,true),false);
 assert.equal(canOccupy(19.25,-76.82,.29,true,true,true,true,true),false);
 assert.equal(canOccupy(52.62,-87.32,.29,true,true,true,true,false),false);
});
