import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m13-layout.js';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {segmentBox} from '../dist/world-collision.js';
import {createM13TruthShelter,truthShelterCollisions,TRUTH_SHELTER_ASSET} from '../dist/m13-truth-shelter.js';

const site=L.DETAIL_PROPS.find(s=>s.id==='truth-console');
const mats=()=>({steel:new T.MeshStandardMaterial()});
test('Vérité canopy: both characters keep open floor access and the shared navigation map is unchanged',()=>{
 const old=L.buildCollisions().filter(c=>!c.id?.startsWith('m13-auvent-verite-')),now=L.buildCollisions(),fixtures=truthShelterCollisions(site);
 assert.equal(now.length-old.length,7);
 for(const character of ['ghju','lylu']){
  const a=new ArenaGame(old,()=>.5,L.createTraversal(),character),b=new ArenaGame(now,()=>.5,L.createTraversal(),character);
  assert.deepEqual(b.navigation.solid,a.navigation.solid);
  for(const z of [-1.6,1.22,1.56]){
   const p={x:site.x-2.4,z:site.z+z,elevation:site.y,bodyHeight:1.75};
   moveInArena(p,4.8,0,.40,now);assert.ok(p.x>site.x+2.25);
  }
  assert.ok(fixtures.every(c=>c.id.endsWith('-dos')||c.id.includes('-pied-')||c.y>site.y+2.40));
  assert.ok(fixtures.some(c=>segmentBox({x:site.x,y:site.y+4,z:site.z+.60},{x:site.x,y:site.y+2,z:site.z+.60},c)!==null));
 }
});
test('Vérité canopy: Blender batches remain fitted to the workstation and low-cost',async()=>{
 const root=new T.Group();
 const buffer=Uint8Array.from(await readFile(TRUTH_SHELTER_ASSET)).buffer;
 const a=createM13TruthShelter(T,root,mats(),site,{fetchImpl:async()=>({ok:true,arrayBuffer:async()=>buffer})});
 assert.equal(await a.ready,true);assert.equal(a.stats().batches,4);assert.ok(a.stats().bytes<22000&&a.stats().triangles<1700);
 const b=new T.Box3().setFromObject(root);
 assert.ok(b.min.x>=site.x-1.54&&b.max.x<=site.x+1.54&&b.min.z>=site.z-1.07&&b.max.z<=site.z+1.052);
 assert.ok(b.min.y>=site.y&&b.max.y<site.y+3&&b.max.y>site.y+2.8);
 a.dispose();assert.equal(root.children.length,0);
 const v=createM13TruthShelter(T,root,mats(),site,{fetchImpl:async()=>({ok:false})});
 assert.equal(await v.ready,false);assert.equal(v.stats().batches,4);v.dispose();
});
