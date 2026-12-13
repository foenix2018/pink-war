import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ASSAUT_LINK as P,assautLinkTone,assautLinkMesh,dressAssautLink} from '../dist/m16-assaut-tunnel-link.js';
import {ESCAPE_WALL_PARTS,ESCAPE_LIMITS} from '../dist/m16-escape-tunnel-plan.js';
import {groundSample} from '../dist/m16-layout.js';
test('l’accès à la bouche du tunnel reste de plain-pied, sans dalle saillante',()=>{
 for(let z=P.start;z<P.end;z+=.19)for(const u of [-3.75,0,3.75]){
  assert.equal(groundSample(P.x+u,z),12);
 }
 assert.ok(ESCAPE_LIMITS.mouth-P.end<.5);
 const g=assautLinkMesh(T,(g,m)=>new T.Mesh(g,m),x=>x,{compact:true});
 const a=g.geometry.attributes.position,c=g.geometry.attributes.color;
 let opaque=0,soft=0;
 for(let i=0;i<a.count;i++){
  assert.ok(Math.abs(a.getX(i)-105)<4.51);
  assert.ok(a.getY(i)>12&&a.getY(i)<12.073);
  if(a.getZ(i)<P.start+.021||a.getZ(i)>P.end-.021) assert.ok(c.getW(i)<.002);
  if(c.getW(i)>.99)opaque++;if(c.getW(i)>.005&&c.getW(i)<.8)soft++;
 }
 assert.ok(opaque>20&&soft>20);
 const tones=new Set(Array.from({length:30},(_,i)=>assautLinkTone(105,-55+i*.48)[0].toFixed(4)));
 assert.ok(tones.size>25);
});
test('les lampes s’appuient sur les piédroits existants et les nouveaux drains sont en rive',()=>{
 const items=[],lights=[];
 const stats=dressAssautLink({box:(...a)=>items.push(a),light:(...a)=>lights.push(a)});
 assert.equal(stats.drains,3);assert.equal(lights.length,2);
 for(const [x,y,z] of lights){
  assert.ok(Math.abs(x-P.x)>P.halfWidth);
  const mount=items.find(k=>Math.abs(k[0]-x)<.005&&k[6]==='assautDark'&&k[1]>14.2&&k[1]<14.4);
  const pier=ESCAPE_WALL_PARTS.find(v=>v.id.startsWith('grand-seuil')&&Math.abs(v.x-x)<v.w*.5);
  assert.ok(mount&&pier&&mount[2]+mount[5]/2>=pier.z-pier.d/2);
 }
 for(const [x,y,z,w,h] of items.filter(t=>t[1]<13)){
  assert.ok(Math.abs(x-P.x)>3.45&&y+h/2<12.09);
 }
});
