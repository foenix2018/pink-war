import {traceShotCollider} from '../dist/world-collision.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m04bis-layout.js';
import {addNorthGallery,NORTH_GALLERY} from '../dist/m04-north-gallery.js';

function fixtures(low){
 const items=[];const M=new Proxy({},{get:(_,key)=>key});
 addNorthGallery({b:(mat,x,y,z,w,h,d)=>items.push({mat,x1:x-w/2,x2:x+w/2,y1:y-h/2,y2:y+h/2,z1:z-d/2,z2:z+d/2}),
  pipe:(mat,a,b,r)=>{const [x,y,z]=a,[X,Y,Z]=b;items.push({mat,x1:Math.min(x,X)-r,x2:Math.max(x,X)+r,y1:Math.min(y,Y)-r,y2:Math.max(y,Y)+r,z1:Math.min(z,Z)-r,z2:Math.max(z,Z)+r});},
  M,low,concrete:'concrete',deck:'deck',pink:'pink'});
 return items;
}

test('north gallery utilities and new trim leave the entire 1.8 metre central lane clear',()=>{
 for(const low of [true,false]){
  const list=fixtures(low);
  const blocking=list.filter(o=>o.x2>-.9&&o.x1<.9&&o.y1<3.23&&o.y2>.06&&o.z2>-42&&o.z1<-30);
  assert.deepEqual(blocking,[]);
  assert.ok(list.length<=(low?390:460),'bounded authored pieces');
  assert.ok(list.some(o=>o.mat==='deck'));assert.ok(list.some(o=>o.mat==='glass'));
 }
});
test('service fixtures and accent lights stay within the roofed bay, without extra light pools',()=>{
 const gallery=L.AREAS.find(o=>o.id==='maintenance');
 assert.equal(NORTH_GALLERY.lamps.length,4);
 assert.ok(NORTH_GALLERY.lamps.every(o=>o.y>3.1&&o.y<gallery.roof&&o.z>=gallery.z1&&o.z<=gallery.z2&&o.x>gallery.x1&&o.x<gallery.x2));
 assert.ok(NORTH_GALLERY.lamps[0].color!==NORTH_GALLERY.lamps[3].color);
 assert.ok(fixtures(true).length<fixtures(false).length);
});
test('both directions between the court, report and ring remain traversable without jumping',()=>{
 const report=L.INTERACTIONS.find(i=>i.id==='doc-maintenance');
 for(const [hero,start,end] of [['ghju',-29,-43.1],['lylu',-43.1,-29]]){
  const game=new ArenaGame(L.buildCollisions({open:L.DOORS.map(d=>d.id)}),()=>.5,L.createTraversal(),hero);
  game.nextWave=Infinity;game.toSpawn=0;
  Object.assign(game.player,{x:0,z:start,elevation:0,grounded:true});
  const direction=Math.sign(end-start);
  let sawReport=false;
  for(let i=0;i<650&&direction*(end-game.player.z)>.1;i++){
   game.step(1/60,{x:0,z:direction,yaw:0,moveYaw:0});
   sawReport||=Math.abs(game.player.z-report.z)<.2;
   assert.ok(Math.abs(game.player.elevation)<.06);
  }
  assert.ok(sawReport);assert.ok(Math.abs(game.player.z-end)<.21);
 }
});

test('round tube and ceiling air trunk block impacts where the visible metal actually is',()=>{
 const scene=L.buildCollisions({open:L.DOORS.map(d=>d.id)});
 const pipe=scene.find(o=>o.kind==='north-coolant-main');
 const duct=scene.filter(o=>o.kind==='north-vent');
 assert.equal(duct.length,4);
 const cast=(y,z)=>traceShotCollider({x:0,y,z},{x:2,y,z},pipe);
 assert.ok(cast(.95,-36));assert.equal(cast(.47,-35.32),null);
 assert.ok(traceShotCollider({x:.9,y:2.9,z:-35},{x:.9,y:4.21,z:-35},duct[1]));
 assert.ok(!traceShotCollider({x:0,y:2.9,z:-35},{x:0,y:4.21,z:-35},duct[1]));
});
