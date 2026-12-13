import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import * as L from '../dist/m20-layout.js';
import {veilleSilverGrain,veilleSilverReflection,createVeilleSilver} from '../dist/m20-brushed-silver.js';
import {renderSilverBezel,renderTerraceFieldKit} from '../dist/m20-environment-finish.js';

test('silver has directional microtexture, roughness and a real reflection source',()=>{
 const W=96,H=64,{albedo,normal,rough}=veilleSilverGrain(W,H);
 let vertical=0,horizontal=0;
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
  const i=(y*W+x)*4;
  horizontal+=Math.abs(normal[i+1]-normal[i+5]);
  vertical+=Math.abs(normal[i+1]-normal[i+W*4+1]);
 }
 assert.ok(vertical>3000&&vertical>horizontal*10);
 for(const a of [albedo,normal,rough])assert.equal(a.length,W*H*4);
 const hdr=veilleSilverReflection(128,64,{hdr:true});assert.ok(hdr.some((v,i)=>i%4===0&&v>3));
 const p=veilleSilverReflection(),light=[];
 for(let i=0;i<p.length;i+=4)light.push(p[i]);
 assert.ok(Math.max(...light)-Math.min(...light)>100);
 for(const compact of [false,true]){
  const finish=createVeilleSilver(T,{compact}),m=finish.material;
  assert.ok(m.isMeshPhysicalMaterial&&m.metalness>.82&&m.roughness<.42&&m.anisotropy>.2);
  assert.equal(m.envMap.mapping,T.EquirectangularReflectionMapping);
  assert.equal(m.envMap.type,T.HalfFloatType);assert.equal(m.envMap.colorSpace,T.LinearSRGBColorSpace);
  assert.ok(m.roughness<.20&&m.metalness>.94);
  assert.equal(m.map.colorSpace,T.SRGBColorSpace);assert.equal(m.normalMap.colorSpace,T.NoColorSpace);
  assert.ok(m.map.image.width<=96&&m.envMap.image.width<=128);
  finish.dispose();
 }
});

test('screen trim leaves the whole screen visible and fits the physical cabinets',()=>{
 const sides=[];
 renderSilverBezel((...v)=>sides.push(v),0,1.4,1.01,1.3,.8);
 assert.equal(sides.length,4);
 assert.ok(sides.every(([x,y,,w,h,,m])=>m==='brushedSilver'&&
  (Math.abs(x)-w/2>.65||Math.abs(y-1.4)-h/2>.4)));
 for(const p of L.PROPS.filter(p=>p.material==='gate'&&p.id.startsWith('prop-8-'))){
  const silver=[],rubber=[];
  const box=(...v)=>{if(v[6]==='brushedSilver')silver.push(v);};
  renderTerraceFieldKit(p,{box,cyl(){},beam(...v){if(v[3]==='rubber')rubber.push(v);},display:{face(){}}});
  assert.equal(silver.length,7);assert.ok(rubber.length);
  assert.ok(silver.every(([x,y,z,w,h,d])=>Math.abs(x-p.x)+w/2<=p.w/2&&Math.abs(z-p.z)+d/2<=p.d/2&&y+h/2<=p.y+p.h));
 }
});
