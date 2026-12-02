import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import { checkpointPlacement, createCheckpointBeacon } from '../dist/checkpoint-beacon.js';

test('M09 uses a physical two-sided checkpoint terminal without a halo or floating crystal',()=>{
 const scene=new T.Scene(), checkpoint=createCheckpointBeacon(T,{scene,style:'terminal'});
 const game={state:'playing',time:0,characterId:'ghju',player:{},obstacles:[],surfaceHeight:()=>10,checkpointPosition:{id:'access',x:-105,y:10,z:122}};
 checkpoint.update(game);
 assert.equal(checkpoint.root.visible,true);
 assert.deepEqual(checkpoint.root.position.toArray(),[-103.4,10,122]);
 assert.deepEqual(checkpoint.root.userData.checkpoint,game.checkpointPosition);
 const solids=checkpoint.root.children;
 assert.ok(solids.every(m=>!['TorusGeometry','OctahedronGeometry'].includes(m.geometry.type)));
 assert.equal(solids.filter(m=>m.material.isMeshBasicMaterial).length,4);
 game.characterId='lylu';checkpoint.update(game);
 assert.ok(solids.filter(m=>m.material.isMeshBasicMaterial).every(m=>m.material.color.getHex()===0x47bdff));
 game.time=1;game.checkpointPosition=null;checkpoint.update(game);assert.equal(checkpoint.root.visible,false);
 checkpoint.dispose();assert.equal(scene.children.length,0);
});
test('M09 checkpoint keeps the established valid placement and other chapters keep their existing art',()=>{
 const scene=new T.Scene(), classic=createCheckpointBeacon(T,{scene});
 assert.ok(classic.root.children.some(m=>m.geometry?.type==='OctahedronGeometry'));
 assert.equal(checkpointPlacement({x:0,z:0,elevation:10},{surfaceHeight:()=>0}),null);
 classic.dispose();assert.equal(scene.children.length,0);
});

test('both garden meshes remove only the authored magenta floor loops at the reunion and extraction',async()=>{
 const [{readFileSync},{gunzipSync},{parsePWM},{stripMeetingFloorLoops,stripExtractionFloorLoop},{DATA}]=await Promise.all([
  import('node:fs'),import('node:zlib'),import('../dist/blender-models.js'),import('../dist/m09-geometry.js'),import('../dist/m09-layout.js')
 ]);
 const terrace=DATA.platforms.find(p=>p.id==='meeting'),pad=DATA.platforms.find(p=>p.id==='extraction');
 for(const name of ['gardens','gardens-low']){
  const buf=gunzipSync(readFileSync(new URL('../dist/assets/m09/'+name+'.pwm.gz',import.meta.url)));
  const asset=parsePWM(T,buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength));
  const rose=asset.primitives.find(p=>p.material==='rose').geometry, before=rose.index.count, vertexData=rose.attributes.position;
  assert.equal(stripMeetingFloorLoops(T,rose,terrace),4800);
  assert.equal(rose.index.count,before-4800*3);
  assert.equal(rose.attributes.position,vertexData);
  assert.equal(stripMeetingFloorLoops(T,rose,terrace),0);
  assert.equal(stripExtractionFloorLoop(T,rose,pad),2000);
  assert.equal(rose.index.count,before-6800*3);
  for(const p of asset.primitives)p.geometry.dispose();
 }
});
