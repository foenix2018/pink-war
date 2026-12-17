import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {SHUTTER72,makeM01ShutterFinishV72,seesShutter72} from '../dist/m01bis-shutter-finish-v72.js';
import {attachM01StationRooms} from '../dist/m01bis-station-rooms.js';
import {canOccupy,stepStation} from '../dist/m01bis-world.js';

const flags=[true,true,true,true,true,true,true,true,true,true];
test('Seuil affleurant et encadrements en dehors de la course du rideau',()=>{
 const detail=makeM01ShutterFinishV72(T);
 assert.equal(SHUTTER72.features.length,10);
 assert.equal(detail.root.children.length,4);
 for(const m of detail.root.children){
  const g=m.geometry,a=g.attributes.position;
  for(let i=0;i<a.count;i++){
   const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
   if(x>-.704&&x<4.997&&z>-37.25&&z<-36.39)assert(y<.019||y>5.60);
  }
 }
 for(const x of [-.30,.9,2.1,3.8,4.7])assert(canOccupy(x,-37.15,.29,...flags));
 assert(!canOccupy(2.1,-37.15,.29,false,true));
 assert.equal(stepStation(6,{x:2.1,z:-39.5}),7);
});
test('Les buffers du décor de la caserne restent plus petits malgré le nouveau seuil',()=>{
 for(const [low,baseline] of [[true,4717092],[false,6312300]]){
  const rooms=attachM01StationRooms(T,new T.Group(),{low,technicalFloor:false});
  const detail=makeM01ShutterFinishV72(T,{low});
  let bytes=detail.stats().packing.reduce((n,x)=>n+x.after,0);
  rooms.root.traverse(m=>{
   if(!m.isMesh)return;
   const g=m.geometry;
   if(m.userData.packing)assert.equal(g.index?.count??g.attributes.position.count,m.userData.packing.source);
   bytes+=Object.values(g.attributes).reduce((n,a)=>n+a.array.byteLength,0)+(g.index?.array.byteLength??0);
  });
  assert(bytes<baseline*.8);
 }
});
test('Décor masqué depuis la cour et les zones éloignées, sans nouvelle texture',async()=>{
 const source={materials:Array.from({length:3},()=>({map:new T.Texture(),normalMap:new T.Texture()})),ready:Promise.resolve(true)};
 const detail=makeM01ShutterFinishV72(T,{source});
 assert(await detail.ready);
 for(let i=0;i<3;i++)assert.equal(detail.root.children[i].material.map,source.materials[i].map);
 assert(!seesShutter72(0,19));
 assert(seesShutter72(2,-39.8));
 assert(!seesShutter72(24,-40));
});
