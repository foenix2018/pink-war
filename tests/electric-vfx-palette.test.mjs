import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ELECTRIC_SWATCH as S,ELECTRIC_ROLE as R,electricCss,heroDischargeTint} from '../dist/electric-vfx-palette.js';
import {createLocalCableArc} from '../dist/violet-storm-bolt.js';
import {createElectricPortal} from '../dist/electric-portal.js';

test('colours reflect the attachment and remain stable across contexts',()=>{
 assert.deepEqual(Object.values(S),[0x963bff,0x267dff,0x18e6ff,0x36ff64,0xffdf31,0xff831e,0xff243f,0xff42c8,0xf0f5ff]);
 assert.equal(electricCss(heroDischargeTint('ghju')),'#ff42c8');
 assert.equal(electricCss(heroDischargeTint('lylu')),'#267dff');
 assert.equal(R.storm,S.violet);
 assert.equal(R.exposedCable,S.yellow);
 assert.equal(R.robotFailure,S.orange);
});
test('local short has a light core, warm halo and bounded, cached geometry',()=>{
 const scene=new T.Scene();
 const fx=createLocalCableArc(T,scene,[[0,.46,0],[.04,.32,0],[.21,.06,0],[.27,0,0]]);
 const geo=new Set(),m=fx.mesh;assert.equal(scene.children.length,1);assert.equal(m.visible,false);
 const {data}=m.material.map.image;
 assert.ok(data[128*4+2]>100,'nearly white central pin');
 assert.ok(data[108*4]>data[108*4+2]*2,'yellow wings');
 for(let i=0;i<32;i++){
  fx.update(true,i/24);
  assert.ok(m.visible&&m.geometry.index.count<500);
  assert.ok(m.geometry.boundingSphere.radius<.45);
  geo.add(m.geometry);
 }
 assert.equal(geo.size,4);
 fx.update(false,2);assert.equal(m.visible,false);fx.dispose();assert.equal(scene.children.length,0);
});
test('split portal uses the cyan and pink swatches in the same instanced halo',()=>{
 const fx=createElectricPortal(T,{low:true});
 fx.update(1.7,{age:1.7});
 const portals=[];fx.group.traverse(o=>{if(o.isInstancedMesh&&o.instanceColor)portals.push(o);});
 assert.equal(portals.length,2);
 const halo=portals[1],color=new T.Color(),used=new Set();
 for(let i=0;i<halo.count;i++)used.add(halo.getColorAt(i,color)??color.getHex());
 assert.deepEqual(used,new Set([S.cyan,S.pink]));assert.ok(fx.arcCount<=700);
 fx.dispose();
});
