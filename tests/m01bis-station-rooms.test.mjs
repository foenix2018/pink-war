import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {STATION_ROOM_ITEMS,STATION_ROOM_COLLIDERS} from '../dist/m01bis-station-rooms-plan.js';
import {attachM01StationRooms} from '../dist/m01bis-station-rooms.js';
import {START,OPENING,canOccupy,stepStation} from '../dist/m01bis-world.js';

const flags=[true,true,true,true,true,true,true,true,true,true];
const free=(x,z,r=.29)=>canOccupy(x,z,r,...flags);
function reached(start,{at,radius}){
 const grid=.28,[x,z]=start.map(c=>Math.round(c/grid)),queue=[[x,z]],seen=new Set([x+':'+z]);
 for(let k=0;k<queue.length;k++){
  const [a,b]=queue[k];if(Math.hypot(a*grid-at[0],b*grid-at[1])<radius*.945)return true;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const u=a+dx,v=b+dz,key=u+':'+v;
   if(!seen.has(key)&&free(u*grid,v*grid,.34)){seen.add(key);queue.push([u,v]);}
  }
 }
 return false;
}
test('the furniture is solid but each task and both sides of the station remain reachable',()=>{
 for(const [x,z] of STATION_ROOM_COLLIDERS)assert(!free(x,z));
 for(const index of [1,2,3,4,5]){
  const o=OPENING[index];assert(reached([START.x,START.z],o),o.id);
 }
 for(const [id,at] of [['hall-west',[-5,-.4]],['hall-east',[4.8,-1.7]],['vestiaires',[9,-6.27]],['bay',[2.3,-25.1]],['atelier',[7.46,-18.54]]])
  assert(reached([START.x,START.z],{at,radius:.67}),id);
 assert.equal(stepStation(0,{x:0,z:1.55}),1);
});
test('all solid objects use the visual footprint and correct floor anchoring',()=>{
 for(const low of [true,false]){
  const scene=new T.Scene(),rooms=attachM01StationRooms(T,scene,{low});
  let max=0;
  for(const [i,it] of STATION_ROOM_ITEMS.entries()){
   const mesh=rooms.root.getObjectByName('Caserne · '+it.id);
   const {min,max:high}=new T.Box3().setFromObject(mesh,true);
   const [x,z,w,d]=STATION_ROOM_COLLIDERS[i];
   assert.ok(min.y>=-.013&&min.y<.10,it.id+' floor='+min.y);
   const wallMax=it.id==='reception'?STATION_ROOM_COLLIDERS.at(-1)[1]+STATION_ROOM_COLLIDERS.at(-1)[3]:z+d;
   assert.ok(min.x>=x-w-.025&&high.x<=x+w+.025&&min.z>=z-d-.025&&high.z<=wallMax+.025,it.id);
   assert.ok(mesh.children.filter(m=>m.isMesh).length<=(it.id==='spares'?5:3));
   max+=mesh.children.reduce((sum,m)=>sum+(m.isMesh?(m.geometry.index?.count??m.geometry.getAttribute('position').count)/3:0),0);
  }
  assert(max<32000,'station total '+max);
  const indicator=rooms.root.getObjectByName('Caserne · electrical').children.find(m=>m.material.emissive.getHex()!==0);
  rooms.update(-9,-16,false);assert.equal(indicator.material.emissiveIntensity,0);
  rooms.update(-9,-16,true);assert.equal(indicator.material.emissiveIntensity,.65);
  rooms.update(6,-7,false);assert.equal(rooms.root.getObjectByName('Caserne / lockers').visible,true);
  assert.equal(rooms.root.getObjectByName('Caserne / maintenance').visible,false);
 }
});
