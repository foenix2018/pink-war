import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
const source=readFileSync(new URL('../dist/m09-art.js',import.meta.url),'utf8');

test('patrol beams preserve exact poses without four new vectors per beam per image',()=>{
 const art=source.slice(source.indexOf('  for(let i=0;i<beams.length;i++){'),source.indexOf('  for(let i=0;i<petals.count;'));
 const scratch=[new T.Vector3(),new T.Vector3(),new T.Vector3(0,1,0)];
 const update=new Function('beams','t','beamEnd','beamDelta','beamUp',art);
 const beams=Array.from({length:5},(_,i)=>({mesh:new T.Object3D(),origin:new T.Vector3(4*i,15,-3*i),end:new T.Vector3(i*.9,2,7-i),h:13+i}));
 for(let i=0;i<60;i++){
  const t=i*.7;update(beams,t,...scratch);
  beams.forEach((b,j)=>{
   const end=b.end.clone();end.x+=Math.sin(t*.28+j)*1.7;end.z+=Math.cos(t*.22+j)*1.7;
   const delta=b.origin.clone().sub(end);
   const midpoint=b.origin.clone().add(end).multiplyScalar(.5);
   const rotation=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.clone().normalize());
   assert.deepEqual(b.mesh.position.toArray(),midpoint.toArray());
   assert.deepEqual(b.mesh.quaternion.toArray(),rotation.toArray());
   assert.equal(b.mesh.scale.y,delta.length()/b.h);
  });
 }
});

test('live beacon visuals only change with the objective, keeping the same visibility and colours',()=>{
 const art=source.slice(source.indexOf('  for(const v of devices.values()){'),source.indexOf('  for(const p of mist)'));
 const update=new Function('devices','deviceVisualWrites',art),deviceVisualWrites={checks:0,visibility:0,color:0};
 const color=new T.Color(), item={group:new T.Group(),beacon:{material:{color}},done:false,available:false};
 const devices=new Map([['control',item]]);const states=[];
 for(const [done,available] of [[false,false],[false,true],[false,true],[true,false],[true,false],[false,false]]){
  Object.assign(item,{done,available});update(devices,deviceVisualWrites);
  states.push([item.group.visible,color.getHex()]);
 }
 assert.deepEqual(states,[[false,0xff6cb4],[true,0xff6cb4],[true,0xff6cb4],[true,0x85e3b1],[true,0x85e3b1],[false,0xff6cb4]]);
 assert.deepEqual(deviceVisualWrites,{checks:6,visibility:3,color:3});
});
