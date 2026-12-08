import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {decodeSector,sectorObstacles,sectorTraversal} from '../dist/m03-sector.js';
import {classifySectorProps} from '../dist/m03-props.js';
import {a3SlabFace,formerA3Slab,A3_PAD_Y} from '../dist/m03-a3-landing.js';
import {ArenaGame} from '../dist/game-logic.js';
import {extraObstacles,INTERACTIONS} from '../dist/m03-layout.js';
import {createM03ViaductEquipment,M03_SWITCHGEAR_HULL} from '../dist/m03-viaduct-equipment.js';

const asset=f=>new URL('../dist/assets/'+f,import.meta.url);
const meta=JSON.parse(readFileSync(asset('m03/vesper-sector.json')));
const traversal=sectorTraversal(meta),collision=sectorObstacles(meta,extraObstacles());
test('the six rendered faces of the old plate and its entire collider are replaced',()=>{
 const {world}=decodeSector(meta,Uint8Array.from(readFileSync(asset('m03/vesper-sector.bin'))).buffer);
 const {drop}=classifySectorProps(meta,world);
 let faces=0;
 for(let i=0;i<world.n;i++){
  const p={};for(const [ax,k] of ['x','y','z'].entries()){
   const c=[0,1,2,3].map(j=>world.pos[i*12+j*3+ax]*meta.scale);p[k+'1']=Math.min(...c);p[k+'2']=Math.max(...c);
  }
  if(a3SlabFace(p)){faces++;assert.ok(drop.has(i));}
 }
 assert.equal(faces,6);
 assert.equal(meta.physicalSolids.filter(formerA3Slab).length,1);
 assert.ok(traversal.height(-9,-17.1)<4.03);
 assert.equal(traversal.height(-12,-17.1),A3_PAD_Y);
 assert.equal(traversal.height(-9,-20.3),A3_PAD_Y);
});

for (const hero of ['ghju','lylu'])test('both directions on the A3 stairs remain grounded: '+hero,()=>{
 const game=new ArenaGame(collision,()=>.5,traversal,hero);game.reset(hero);game.state='playing';game.nextWave=Infinity;
 Object.assign(game.player,{x:-9,z:-6.55,elevation:0,grounded:true});
 const drag=z=>{
  for(let i=0;i<850&&Math.abs(game.player.z-z)>.17;i++){
   game.step(1/60,{x:0,z:Math.sign(z-game.player.z),yaw:0,moveYaw:0});
   assert.ok(game.player.grounded,'the stair remains supported at z '+game.player.z);
  }
  assert.ok(Math.abs(game.player.z-z)<.19);
 };
 drag(-21.0);assert.ok(game.player.elevation>5.0);
 drag(-6.55);assert.equal(game.player.elevation,0);
});

test('the viaduct cabinet is deferred and bounded, separate from the live control',async()=>{
 const root=new T.Group(),M=Object.fromEntries(['steel','trafo'].map(x=>[x,new T.MeshStandardMaterial()]));
 const bytes=readFileSync(asset('m03-viaduc-equipement.glb.gz'));assert.ok(bytes.length<22000);
 let calls=0;
 const kit=createM03ViaductEquipment(T,root,M,{low:true,load:async()=>{calls++;return (await new GLTFLoader().parseAsync(Uint8Array.from(gunzipSync(bytes)).buffer,'')).scene;}});
 kit.update({x:-9,z:-19});assert.equal(calls,0);
 kit.update({x:-68,z:-51});for(let i=0;i<24&&kit.stats().state==='loading';i++)await new Promise(r=>setImmediate(r));
 assert.deepEqual(kit.stats(),{state:'ready',triangles:1260,meshes:3,sites:1});
 const b=new T.Box3().setFromObject(root.getObjectByName('Poste du viaduc / armoire Blender'));
 const {x,z,hx,hz,height}=M03_SWITCHGEAR_HULL;
 assert.ok(b.min.x>=x-hx&&b.max.x<=x+hx&&b.min.z>=z-hz&&b.max.z<=z+hz&&b.max.y<=height);
 const sw=INTERACTIONS.find(i=>i.id==='transfo');
 assert.ok(Math.hypot(sw.x-x,sw.z-z)>3);
});
