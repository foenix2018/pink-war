import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {GENERATORS,floorAt,GENERATOR_CONTROLS} from '../dist/m12-layout.js';

function read(suffix){
 const gz=readFileSync(new URL('../dist/assets/m12/refit219/liaison-gen-v219'+suffix+'.glb.gz',import.meta.url));
 const b=gunzipSync(gz),j=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
 const p=j.meshes.flatMap(m=>m.primitives);
 return {j,p,tri:p.reduce((n,x)=>n+j.accessors[x.indices].count/3,0),size:gz.length};
}
test('Blender compact retains all four finishes and needs fewer triangles and bytes',()=>{
 const full=read(''),lite=read('-compact');
 assert.equal(full.p.length,4);assert.equal(lite.p.length,4);
 assert.deepEqual(full.j.materials.map(m=>m.name),lite.j.materials.map(m=>m.name));
 assert.ok(lite.tri<full.tri&&lite.size<full.size);
});
test('all three activation faces align with the flat service pads outside the casings',()=>{
 for(const control of Object.values(GENERATOR_CONTROLS)){
  const [x,z]=GENERATORS.find(([x])=>Math.abs(x+.63-control.face.x)<.001);
  assert.ok(control.face.x>x+.29&&control.face.x<x+1.34);
  assert.ok(control.face.z>z+2.544&&control.face.z<z+3.21);
  for(const [dx,dz] of [[-1.42,1.66],[1.46,3.54],[-1.42,3.54],[1.46,1.66]])assert.equal(floorAt(x+dx,z+dz),4);
 }
 for(const suffix of ['', '-compact']){
  const {p,j}=read(suffix);
  for(const {attributes} of p){
   const {min,max}=j.accessors[attributes.POSITION];
   assert.ok(min[0]>=-103.43&&max[0]<=-73.53);
   assert.ok(min[1]>4&&max[1]<4.16);
   assert.ok(min[2]>=9.64&&max[2]<=11.55);
  }
 }
});
