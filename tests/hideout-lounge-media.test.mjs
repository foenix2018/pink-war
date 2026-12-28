import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {REFUGE_ROOMS,REFUGE_STATIONS} from '../dist/aegis-refuge-layout.js';
import {createHideoutLoungeMedia,LOUNGE_TV_CHANNELS,LOUNGE_TV_STATION,tvControlPoint,APARTMENT_TV_WALL} from '../dist/hideout-lounge-media.js';

import {loungeTVMenu} from '../dist/hideout-immersion-controls.js';

function setup(low=false,opts={}){
 const text=[],context={setTransform(){},fillRect(){},createLinearGradient(){return {addColorStop(){}}},createRadialGradient(){return {addColorStop(){}}},strokeRect(){},closePath(){},ellipse(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},arc(){},fill(){},fillText(value){text.push(value);}};
 const canvas={width:0,height:0,getContext(){return context;}};
 return {text,canvas,tv:createHideoutLoungeMedia(T,{low,canvasFactory:()=>canvas,...opts})};
}
test('physical screen and its shelf stay flush in the existing lounge',()=>{
 const {tv}=setup(true),room=REFUGE_ROOMS.find(room=>room.id==='lounge'),station=LOUNGE_TV_STATION;
 const shape=new T.Box3().setFromObject(tv.root);const [x0,z0,x1,z1]=room.bounds;
 assert.ok(shape.min.x>x0&&shape.max.x<x1&&shape.min.z>z0&&shape.max.z<z0+.5);
 assert.ok(shape.min.y>room.y+.65&&shape.max.y<room.y+2.25);
 assert.equal(station.y,room.y);assert.ok(station.x>x0&&station.x<x1&&station.z>z0&&station.z<z1);
 assert.ok(station.z-shape.max.z>1.2);
 const inGame=REFUGE_STATIONS.find(s=>s.id===station.id);
 assert.deepEqual([inGame.x,inGame.z,inGame.y,inGame.radius,inGame.room],[station.x,station.z,station.y,station.radius,station.room]);
 assert.ok(tv.root.children.length<=8);
 const triangles=tv.root.children.reduce((sum,m)=>sum+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0);
 assert.ok(triangles<4200,triangles+' triangles');
 tv.dispose();
});
test('channels and power change the actual LCD texture and the front status lamp',()=>{
 const {tv,canvas,text}=setup();assert.deepEqual([canvas.width,canvas.height],[512,288]);
 const lcd=tv.root.getObjectByName('AEGIS TV / dalle LCD'),lamp=tv.root.getObjectByName('AEGIS TV / voyant');
 assert.equal(tv.snapshot().channel,'cinema');
 assert.ok(text.includes('LE DERNIER TRAM'));
 assert.equal(lcd.material.map.image,canvas);assert.ok(lamp.material.emissiveIntensity>0);
 const texVersion=lcd.material.map.version;
 assert.equal(tv.nextChannel().channel,'journal');assert.ok(lcd.material.map.version>texVersion);
 assert.equal(tv.nextChannel().channel,'reseau');
 assert.equal(tv.nextChannel().channel,'archives');assert.equal(tv.nextChannel().channel,'cinema');
 assert.equal(tv.selectChannel('does-not-exist').channel,'cinema');
 tv.togglePower();assert.equal(lcd.material.map,null);assert.equal(lamp.material.emissiveIntensity,0);
 const stopped=tv.snapshot().updates;tv.selectChannel('archives');tv.update(4,LOUNGE_TV_STATION);assert.equal(tv.snapshot().updates,stopped);
 tv.togglePower();assert.equal(tv.snapshot().channel,'archives');assert.ok(text.includes(LOUNGE_TV_CHANNELS[3].title));
 tv.dispose();
});
test('LCD updates stay bounded, local to the same floor, and stop after disposal',()=>{
 const {tv,canvas}=setup(true);assert.deepEqual([canvas.width,canvas.height],[320,180]);
 const nearby={...LOUNGE_TV_STATION};for(let i=1;i<=200;i++)tv.update(i/100, {...nearby,z:60});
 assert.equal(tv.snapshot().updates,1);
 for(let i=201;i<=400;i++)tv.update(i/100, {...nearby,elevation:0});
 assert.equal(tv.snapshot().updates,1);
 for(let i=401;i<=600;i++)tv.update(i/100,nearby);
 assert.ok(tv.snapshot().updates<=8&&tv.snapshot().updates>2);
 const scene=new T.Scene();scene.add(tv.root);tv.dispose();assert.equal(scene.children.length,0);
 const stop=tv.snapshot().updates;tv.update(12,nearby);assert.equal(tv.snapshot().updates,stop);
});

test('two visibly different cabinets, unobstructed panels and independent channels',()=>{
 const home=setup(true,{wall:APARTMENT_TV_WALL,variant:'apartment'}).tv,lounge=setup(true).tv;
 assert.notEqual(home.root.name,lounge.root.name);
 assert.ok(home.root.getObjectByName('AEGIS TV / noyer satiné'));
 assert.ok(lounge.root.getObjectByName('AEGIS TV / bandeau signalétique AEGIS'));
 for(const tv of [home,lounge]){
  assert.ok(tv.root.children.length<=8);
  assert.ok(tv.root.children.reduce((sum,m)=>sum+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0)<4200);
  const panel=tv.root.getObjectByName('AEGIS TV / dalle LCD');
  tv.root.updateMatrixWorld(true);
  for(const [x,y] of [[-.73,-.37],[.73,-.37],[-.73,.37],[.73,.37],[0,0]]){
   const origin=tv.root.localToWorld(new T.Vector3(x,panel.position.y+y,1));
   const dest=tv.root.localToWorld(new T.Vector3(x,panel.position.y+y,0));
   assert.equal(new T.Raycaster(origin,dest.sub(origin).normalize()).intersectObject(tv.root,true)[0]?.object,panel);
  }
 }
 const wall=APARTMENT_TV_WALL,shape=new T.Box3().setFromObject(home.root);
 assert.ok(shape.min.x>wall.x-.325&&shape.max.x<wall.x+.007);
 assert.ok(shape.min.z>wall.z-.92&&shape.max.z<wall.z+.92);
 const p=tvControlPoint(wall,'apartment'),q=tvControlPoint();
 assert.ok(p.x<wall.x&&p.z>wall.z&&q.y<0);
 assert.equal(p.absoluteAudioY,true);assert.equal(q.absoluteAudioY,true);
 home.nextChannel();assert.equal(lounge.snapshot().channel,'cinema');
 assert.equal(loungeTVMenu(home,{}, {apartment:true}).title,'Télévision du salon');
 home.dispose();lounge.dispose();
});

test('la partie muette de GAB-1 réutilise la dalle et rend sa chaîne à la fin',()=>{
 const {tv,text,canvas}=setup(true,{wall:APARTMENT_TV_WALL,variant:'apartment'});
 const player={x:0,z:-1.5,elevation:0};tv.selectChannel('archives');
 const lcd=tv.root.getObjectByName('AEGIS TV / dalle LCD');
 tv.setGabDemo(true);tv.update(1,player);
 assert.ok(tv.snapshot().gabDemo);assert.ok(text.includes('FRACTURE'));
 assert.equal(lcd.material.map.image,canvas);assert.equal(tv.snapshot().channel,'archives');
 const count=tv.snapshot().updates;
 tv.setGabDemo(true);tv.update(1.05,player);assert.equal(tv.snapshot().updates,count);
 tv.setGabDemo(false);tv.update(1.10,player);assert.equal(tv.snapshot().gabDemo,false);
 assert.equal(text.at(-2),'Archives du refuge');
 tv.setPower(false);tv.setGabDemo(true);tv.update(2,player);assert.equal(tv.snapshot().gabDemo,false);
 assert.equal(lcd.material.map,null);tv.dispose();
});
