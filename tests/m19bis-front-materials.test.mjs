import test from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {FRONT_TEXTURES,metricUvs,trenchShade} from '../dist/m19bis-front-materials.js';
import {m15ScanPath} from '../dist/m15-scan-materials.js';

test('three independent offline PBR sets with a bounded mobile payload',()=>{
 let bytes=0;
 for(const id of Object.values(FRONT_TEXTURES))for(const ch of ['diff','normal','rough']){
  const url=new URL('../dist/'+m15ScanPath(id,ch),import.meta.url);
  bytes+=statSync(url).size;
 }
 assert.equal(Object.keys(FRONT_TEXTURES).length,3);
 assert.ok(bytes<610000);
});
test('world-scale UVs respect offsets and projection without altering vertex geometry',()=>{
 const g=new T.PlaneGeometry(4,4).rotateX(-Math.PI/2);
 const mapped=metricUvs(g,new T.Matrix4().makeTranslation(12,2,-8),2);
 assert.equal(mapped.attributes.position.count,6);
 const x=mapped.attributes.position.getX(0),z=mapped.attributes.position.getZ(0);
 assert.equal(mapped.attributes.uv.getX(0),x/2);
 assert.equal(mapped.attributes.uv.getY(0),-z/2);
 assert.equal(mapped.attributes.position.getY(0),2);
 assert.notEqual(g.attributes.position.getY(0),2);
});
test('the wet trench floor is darker than elevated dry banks',()=>{
 const damp=trenchShade(1,-100,-2.8,0),dry=trenchShade(1,-100,1.3,9);
 assert.ok(damp.every((v,i)=>v<dry[i]));assert.ok(dry.every(x=>Number.isFinite(x)&&x<1.3));
});
