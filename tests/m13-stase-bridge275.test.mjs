import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m13-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {cutJanusRect} from '../dist/m08-junctions.js';
import {partitionM13Floors} from '../dist/m13-floor-spec.js';
import {railDetail} from '../dist/infrastructure-detail.js';
import {STASE_BRIDGE_275 as B,staseBridgeRail275,attachStaseBridge275} from '../dist/m13-passerelle-stase-v275.js';

const area=r=>(r.x2-r.x1)*(r.z2-r.z1);
test('The new skin replaces exactly 157.5 m² of the existing metal bridge',()=>{
 let removed=0;
 for(const f of partitionM13Floors(L.FLOORS,L.BRIDGES).cells){
  const n=area(f)-cutJanusRect(f,B).reduce((a,p)=>a+area(p),0);
  if(n>0)assert.equal(f.material,'serviceFloor');removed+=n;
 }
 assert.equal(removed,157.5);
});
test('Three lanes cross the bridge in both directions without climbing or jumping',()=>{
 const game=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal());
 game.nextWave=-1;game.configureWeaponAccess({mode:'campaign',level:13});
 for(const x of [-81.2,-79,-76.8]){
  Object.assign(game.player,{x,z:9.1,elevation:8,grounded:true,verticalSpeed:0});
  for(const z of [-14.75,9.1]){
   for(let f=0;f<900;f++){
    const dz=z-game.player.z;if(Math.abs(dz)<.14)break;
    const yaw=dz<0?0:Math.PI;
    game.step(1/60,{x:0,z:-Math.min(1,Math.abs(dz)*2.7),yaw,moveYaw:yaw});
   }
   assert.ok(Math.abs(game.player.z-z)<.25,JSON.stringify([x,z,game.player.z]));
   assert.ok(Math.abs(game.player.elevation-8)<.035);
  }
 }
});
const material=()=>Object.fromEntries(['wornFloor','steel','dark'].map(x=>[x,new T.MeshStandardMaterial()]));
const fetchImpl=async url=>({ok:!url.pathname.includes('refit276'),arrayBuffer:async()=>Uint8Array.from(readFileSync(url)).buffer});
test('Compact rails preserve all centerlines and reduce total geometry after adding the deck',async()=>{
 const spans=L.RAILS.filter(x=>staseBridgeRail275(...x));
 assert.equal(spans.length,2);
 const cyl=spans.flatMap(([x,z,a,b])=>railDetail([x,8,z],[a,8,b],{compact:true})).filter(p=>p.g==='cyl'&&p.a[0]===p.b[0]&&p.a[2]===p.b[2]);
 const g10=new T.CylinderGeometry(1,1,1,10),g6=new T.BoxGeometry(1,1,1);
 const saved=cyl.length*(g10.index.count-g6.index.count)/3;
 const root=new T.Group(),m=material();let lights=0;
 const a=attachStaseBridge275(T,root,8,m,{compact:true,fetchImpl,light:()=>({intensity:++lights})});
 assert.equal(await a.ready,true);assert.equal(a.stats().batches,4);assert.equal(lights,2);assert.ok(a.stats().triangles<saved);assert.ok(a.stats().bytes<10000);
 root.traverse(o=>{if(!o.isMesh)return;o.geometry.computeBoundingBox();const {min,max}=o.geometry.boundingBox;
  assert.ok(min.x>=-3.501&&max.x<=3.501&&min.z>=-11.251&&max.z<=11.251&&min.y>=0&&max.y<.081);
 });
 a.dispose();assert.equal(root.children.length,0);
});
test('Standard asset loads and missing download restores the same surface footprint',async()=>{
 const root=new T.Group();const m=material();
 const a=attachStaseBridge275(T,root,8,m,{fetchImpl});
 assert.equal(await a.ready,true);assert.equal(a.stats().batches,4);a.dispose();
 let b;const f=attachStaseBridge275(T,root,8,m,{fetchImpl:async()=>({ok:false}),legacy:(p,r)=>{b=r;}});
 assert.equal(await f.ready,false);assert.equal(f.stats().mode,'native');assert.deepEqual(b,B);f.dispose();
});
