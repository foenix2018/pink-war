import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {extensionObstacles,DOORS,INTERACTIONS} from '../dist/m01-extension-layout.js';
import {CampaignLevel1} from '../dist/campaign-level1.js';
import {createLevel1Obstacles} from '../dist/level1-layout.js';
import {installM01Extension} from '../dist/m01-extension.js';
import {M01_TECH_ASSEMBLIES,streamM01Technical} from '../dist/m01-blender-technical.js';

const asset=readFileSync(new URL('../dist/assets/m01-workshop/technical-room.glb.gz',import.meta.url));
const raw=gunzipSync(asset);
const read=()=>new GLTFLoader().parseAsync(Uint8Array.from(raw).buffer,'').then(x=>x.scene);
const settle=async job=>{
 for(let i=0;i<30&&job.stats()==='loading';i++)await new Promise(r=>setTimeout(r,10));
 return job.stats();
};
const make=()=>{
 const scene=new T.Scene(),root=new T.Group();scene.add(root);
 return {scene,root,props:extensionObstacles().filter(o=>Object.hasOwn(M01_TECH_ASSEMBLIES,o.kind)).map(o=>{
  const fallback=new T.Group();root.add(fallback);return {o,fallback};
 })};
};

test('both Blender props fit the authored collision volumes, with only 35 mm clearance for front handles',async()=>{
 assert.ok(asset.length<52000);
 const scene=await read();
 let tris=0;scene.traverse(o=>{if(o.isMesh){assert.ok(o.geometry.hasAttribute('uv'));tris+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});
 assert.ok(tris<3900);
 for(const {o} of make().props){
  const node=scene.getObjectByName(M01_TECH_ASSEMBLIES[o.kind]),b=new T.Box3().setFromObject(node);
  const overhang=o.kind==='switchboard'?.035:0;
  assert.ok(b.max.x<=o.hx+overhang&&b.min.x>=-o.hx);
  assert.ok(b.max.z<=o.hz&&b.min.z>=-o.hz);
  assert.ok(b.min.y>=-.00001&&b.max.y<=o.height);
 }
});

test('one lazy download swaps both parts, their shared art and a pilot without adding a light',async()=>{
 const {root,props}=make();let count=0;
 const job=streamM01Technical(root,props,{low:true,load:()=>{count++;return read();}});
 job.update({x:0,z:100});assert.equal(job.stats(),'idle');
 job.update({x:-82,z:48});job.update({x:-82,z:48});
 assert.equal(await settle(job),'ready');assert.equal(count,1);
 for(const {o,fallback} of props){
  const node=root.getObjectByName(M01_TECH_ASSEMBLIES[o.kind]);
  assert.deepEqual(node.position.toArray(),[o.x,o.y,o.z]);
  assert.equal(fallback.visible,false);
  node.traverse(m=>assert.ok(!m.isLight));
 }
 let pilot;root.traverse(o=>{if(o.isMesh&&/puissance/i.test(o.material.name))pilot=o.material;});
 job.update({x:-82,z:48},false);assert.equal(pilot.emissiveIntensity,0);
 job.update({x:-82,z:48},true);assert.ok(pilot.emissiveIntensity>.5);
});

test('an incomplete or offline asset retains both base props without throwing',async()=>{
 for(const denied of [true,false]){
  const {root,props}=make();
  const job=streamM01Technical(root,props,{load:()=>denied?Promise.reject(Error('offline')):Promise.resolve(new T.Group())});
  job.update({x:-82,z:48});
  assert.equal(await settle(job),'fallback');
  for(const {fallback} of props)assert.ok(fallback.visible);
 }
});

test('correct masonry height across the doorway keeps a real usable ground passage',()=>{
 const door=DOORS.find(o=>o.id==='technique');
 const game=new CampaignLevel1(createLevel1Obstacles(),()=>.5,'ghju');
 const ext=installM01Extension(game);ext.start();
 game.enemies.length=0;game.invulnerable=1e9;
 Object.assign(game.player,{x:-82,z:door.centre,elevation:0,grounded:true});
 const cap=game.obstacles.find(o=>o.doorway===door.id);
 assert.deepEqual([cap.x,cap.z,cap.y,cap.height],[door.fixed,door.centre,door.height,1]);
 let grounded=0;
 for(let i=0;i<230&&game.player.x>-85.5;i++){
  game.step(1/60,{x:-1,z:0,moveYaw:0,yaw:0});
  grounded+=Number(!game.player.grounded);
 }
 assert.ok(game.player.x<-84.1,JSON.stringify(game.player));
 assert.equal(grounded,0);
});

test('the original fuel-to-power sequence completes and saves the restored room state',()=>{
 const game=new CampaignLevel1(createLevel1Obstacles(),()=>.5,'ghju');
 const ext=installM01Extension(game);ext.start();
 game.stage='x-groupe';
 const doControl=id=>{
  const c=INTERACTIONS.find(i=>i.id===id);
  Object.assign(game.player,{x:c.x,z:c.z,elevation:0,grounded:true});
  return game.interact();
 };
 assert.equal(doControl('demarreur'),false);
 assert.equal(doControl('gazole'),true);
 assert.equal(doControl('demarreur'),true);
 assert.equal(ext.stationPowered,false);
 game.time+=40;game.step(1/60,{});
 assert.equal(ext.stationPowered,true);
 assert.equal(game.stage,'x-remise');
 game.enemies.length=0;
 const mem=new Map(),storage={setItem:(k,v)=>mem.set(k,v),getItem:k=>mem.get(k)??null};
 assert.ok(ext.writeCheckpoint(storage));
 const data=JSON.parse([...mem.values()][0]);
 assert.ok(data.done.includes('groupe'));
 assert.equal(data.stage,'x-remise');
});
