import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inflateRawSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {Assembly} from '../dist/geo.js';
import {readVesperPack} from '../dist/vesper-01-pack-reader.js';
import {MESH_DATA,MESH_INDEX_DATA} from '../dist/levels/vesper-01-mesh.js';
import {CampaignLevel1} from '../dist/campaign-level1.js';
import {buildServiceJunction} from '../dist/m01-service-junction.js';
import {createLevel1Obstacles} from '../dist/level1-layout.js';
import {LEGACY_FURNITURE,removeLegacyFurniture,buildTriageFurniture,buildWorkshopLathe,buildWorkshopBench,buildWorkshopRack,buildConvoyCrates,buildTriageCanopy} from '../dist/m01-triage-workshop-models.js';

const pack=readVesperPack(readFileSync(new URL('../dist/assets/m01/vesper-01-art.pwv1',import.meta.url)));
function decode(material,legacy=false){
 const [,vertices,index]=legacy?[material,Buffer.from(MESH_DATA[material],'base64'),Buffer.from(MESH_INDEX_DATA[material],'base64')]:pack.meshBlocks.find(p=>p[0]===material);
 const data=new T.InterleavedBuffer(new Float32Array(Uint8Array.from(inflateRawSync(vertices)).buffer),8),g=new T.BufferGeometry();
 return g.setAttribute('position',new T.InterleavedBufferAttribute(data,3,0)).setIndex(new T.BufferAttribute(new Uint32Array(Uint8Array.from(inflateRawSync(index)).buffer),1));
}
for(const legacy of [false,true])test('only the identified Blender triangles are removed: '+(legacy?'offline pack':'binary pack'),()=>{
 const found=[];
 for(const material of ['rust','steel','plaster','concrete','brick']){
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
 assert.deepEqual(removeLegacyFurniture(g,'rust'),LEGACY_FURNITURE.filter(s=>s[1]==='rust'&&s[2]!==13704).map(s=>s[0]));
 assert.deepEqual(g.index.array.subarray(13704*3,13748*3),original.subarray(13704*3,13748*3));
});
test('all authoritative collision envelopes remain at the same metric anchors',()=>{
 const obs=createLevel1Obstacles();
 for(const [id,,,x,z,w,d,h,base=0] of LEGACY_FURNITURE){
  const ph=id.startsWith('triage-canopy-post')?'triage-canopy-post':id.startsWith('service-wall')?'connector-side':id==='service-lintel'?'annex-service-lintel':id;
  const found=obs.find(o=>o.courtyardPart===ph&&o.x===x&&o.z===z);
  assert.ok(found,id);
  if(!id.startsWith('triage-canopy')&&!id.startsWith('service-'))assert.ok(found.cover,id);
  assert.deepEqual([found.x,found.z,Math.round(found.y*1000)/1000,found.hx*2,found.hz*2,found.height],[x,z,base,w,d,h]);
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

test('canopy construction retains a clear passage below the structural brackets',()=>{
 const maps=Object.fromEntries(['steel','dark','rust'].map(n=>[n,new T.MeshStandardMaterial()]));
 const ids=LEGACY_FURNITURE.filter(s=>s[0].startsWith('triage-canopy')).map(s=>s[0]);
 const a=new Assembly(),parent=new T.Group();
 buildTriageCanopy(T,a,maps,new Set(ids));
 assert.equal(a.build(parent).length,3);
 let triangles=0;
 for(const mesh of parent.children){
  const p=mesh.geometry.attributes.position;
  triangles+=(mesh.geometry.index?.count??p.count)/3;
  for(let i=0;i<p.count;i++){
   const [x,y,z]=[p.getX(i),p.getY(i),p.getZ(i)];
   assert.ok(x>=-35.401&&x<=-24.599&&z>=75.599&&z<=80.401&&y>=-.001&&y<=3.311,[x,y,z].join(','));
   if(y<2.70)assert.ok([-35,-25].some(px=>Math.abs(x-px)<.081)&&[76,80].some(pz=>Math.abs(z-pz)<.092),[x,y,z].join(','));
  }
 }
 assert.ok(triangles>=1200&&triangles<=3600,triangles);
});

test('service junction keeps the 2.9 m clearance and the lane stays walkable both ways',()=>{
 const ids=new Set(['service-wall-a','service-wall-b','service-lintel']);
 const maps=Object.fromEntries(['steel','dark','brick','concrete'].map(n=>[n,new T.MeshStandardMaterial()]));
 const batch=new Assembly(),parent=new T.Group();
 buildServiceJunction(T,batch,maps,ids);
 assert.equal(batch.build(parent).length,4);
 for(const mesh of parent.children){
  const p=mesh.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   const y=p.getY(i),z=p.getZ(i);
   if(Math.abs(z-59)<3.15)assert.ok(y<.028||y>=2.8999,[p.getX(i),y,z]);
  }
 }
 for(const [x0,target] of [[-18,-7],[-7,-18]]){
  const g=new CampaignLevel1(createLevel1Obstacles(),()=>.5);
  Object.assign(g.player,{x:x0,z:58.9,elevation:0,grounded:true});
  for(let i=0;i<200&&(target-x0)*(target-g.player.x)>1;i++){
   g.enemies=[];g.step(.05,{x:Math.sign(target-x0),z:0,yaw:0});
  }
  assert.ok(Math.abs(g.player.x-target)<.2,g.player.x);
  assert.equal(g.player.elevation,0);
 }
});
