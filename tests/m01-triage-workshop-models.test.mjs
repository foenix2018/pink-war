import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inflateRawSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {Assembly} from '../dist/geo.js';
import {readVesperPack} from '../dist/vesper-01-pack-reader.js';
import {MESH_DATA,MESH_INDEX_DATA} from '../dist/levels/vesper-01-mesh.js';
import {createLevel1Obstacles} from '../dist/level1-layout.js';
import {LEGACY_FURNITURE,removeLegacyFurniture,buildTriageFurniture,buildWorkshopLathe,buildWorkshopBench,buildWorkshopRack,buildConvoyCrates} from '../dist/m01-triage-workshop-models.js';

const pack=readVesperPack(readFileSync(new URL('../dist/assets/m01/vesper-01-art.pwv1',import.meta.url)));
function decode(material,legacy=false){
 const [,vertices,index]=legacy?[material,Buffer.from(MESH_DATA[material],'base64'),Buffer.from(MESH_INDEX_DATA[material],'base64')]:pack.meshBlocks.find(p=>p[0]===material);
 const data=new T.InterleavedBuffer(new Float32Array(Uint8Array.from(inflateRawSync(vertices)).buffer),8),g=new T.BufferGeometry();
 return g.setAttribute('position',new T.InterleavedBufferAttribute(data,3,0)).setIndex(new T.BufferAttribute(new Uint32Array(Uint8Array.from(inflateRawSync(index)).buffer),1));
}
for(const legacy of [false,true])test('only the seven profiled cases are removed: '+(legacy?'offline pack':'binary pack'),()=>{
 const found=[];
 for(const material of ['rust','steel','plaster']){
  const g=decode(material,legacy),original=g.index.array,pos=g.attributes.position;
  found.push(...removeLegacyFurniture(g,material));
  const specs=LEGACY_FURNITURE.filter(s=>s[1]===material);
  const expected=original.filter((_,i)=>!specs.some(s=>i>=s[2]*3&&i<(s[2]+44)*3));
  assert.deepEqual(g.index.array,expected);
  assert.equal(g.attributes.position,pos);
 }
 assert.deepEqual(found.sort(),LEGACY_FURNITURE.map(s=>s[0]).sort());
});
test('fingerprint mismatch leaves the changed floor or changed object intact',()=>{
 const g=decode('rust'),original=g.index.array,p=g.attributes.position,index=original[13704*3];
 p.setX(index,p.getX(index)+.05);
 assert.deepEqual(removeLegacyFurniture(g,'rust'),['convoy-crates','workshop-bench']);
 assert.deepEqual(g.index.array.subarray(13704*3,13748*3),original.subarray(13704*3,13748*3));
});
test('all seven authoritative cover envelopes remain at the same metric anchors',()=>{
 const obs=createLevel1Obstacles();
 for(const [id,,,x,z,w,d,h] of LEGACY_FURNITURE){
  const found=obs.find(o=>o.courtyardPart===id);
  assert.ok(found?.cover,id);
  assert.deepEqual([found.x,found.z,found.y,found.hx*2,found.hz*2,found.height],[x,z,0,w,d,h]);
 }
});
test('four models are bounded, grounded and batched in existing materials',()=>{
 const maps=Object.fromEntries(['steel','dark','rust'].map(n=>[n,new T.MeshStandardMaterial()]));
 const a=new Assembly(),parent=new T.Group();
 buildTriageFurniture(T,a,maps,new Set(LEGACY_FURNITURE.map(s=>s[0])));
 buildWorkshopLathe(T,a,maps);
 assert.equal(a.build(parent).length,3);
 let triangles=0;
 for(const mesh of parent.children){
  const p=mesh.geometry.attributes.position;
  triangles+=(mesh.geometry.index?.count??p.count)/3;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   assert.ok(LEGACY_FURNITURE.some(([,,,cx,cz,w,d,h])=>Math.abs(x-cx)<w/2+.11&&Math.abs(z-cz)<d/2+.27&&y>=-.00001&&y<h+.86),[x,y,z].join(', '));
  }
 }
 assert.ok(triangles>=1200&&triangles<=5200,triangles);
});

test('convoy and workshop replacements are grounded, compact and batched',()=>{
 const maps=Object.fromEntries(['steel','dark','rust'].map(n=>[n,new T.MeshStandardMaterial()]));
 for(const [id,build] of [['convoy-crates',buildConvoyCrates],['workshop-bench',buildWorkshopBench],['workshop-rack',buildWorkshopRack]]){
  const [,,,cx,cz,w,d,h]=LEGACY_FURNITURE.find(s=>s[0]===id);
  const a=new Assembly(),parent=new T.Group();build(T,a,maps);
  assert.equal(a.build(parent).length,3);
  let min=100,triangles=0;
  for(const mesh of parent.children){
   const p=mesh.geometry.attributes.position;
   triangles+=(mesh.geometry.index?.count??p.count)/3;
   for(let i=0;i<p.count;i++){
    const [x,y,z]=[p.getX(i),p.getY(i),p.getZ(i)];min=Math.min(min,y);
    assert.ok(Math.abs(x-cx)<w/2+.065&&Math.abs(z-cz)<d/2+.09&&y>-.001&&y<h+(id==='workshop-bench'?.35:.003),id+': '+[x,y,z].join(', '));
   }
  }
  assert.ok(min<.020,id+' must touch ground');
  assert.ok(triangles>=560&&triangles<=2700,id+': '+triangles);
 }
});
