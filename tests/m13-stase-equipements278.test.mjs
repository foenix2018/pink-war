import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m13-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {attachStaseService278,isStaseService278,STASE_SERVICE_ORIGIN} from '../dist/m13-stase-equipements-v278.js';

const mats=()=>Object.fromEntries(['steel','dark','ceramic'].map(k=>[k,new T.MeshStandardMaterial()]));
const fetchImpl=async u=>({ok:true,arrayBuffer:async()=>Uint8Array.from(readFileSync(u)).buffer});
const sites=L.DRESS_PROPS.filter(p=>isStaseService278(p.id));
test('Only five props in the main stasis hall; quarantine props are excluded',()=>{
 assert.deepEqual(sites.map(s=>s.id).sort(),[0,1,2,3,4].map(i=>'v4-stase-'+i));
 assert.equal(isStaseService278('v4-stase-west-0'),false);
 assert.equal(isStaseService278('stase-console'),false);
});
test('Both Blender profiles pack into five shared batches including single-pass glass and one replacement local light',async()=>{
 for(const compact of [true,false]){
  const root=new T.Group(),ls=[],r=attachStaseService278(T,root,mats(),L.DRESS_PROPS,{compact,fetchImpl,light:(...p)=>{const a={intensity:p[4]};ls.push(a);return a;}});
  assert.equal(await r.ready,true);
  const a=r.stats();assert.equal(a.batches,5);assert.equal(a.props,5);assert.equal(a.emitters,1);assert.ok(a.bytes<(compact?28000:32000));assert.ok(a.triangles<(compact?2410:2750));
  const g=root.getObjectByName('Stase / verre');assert.ok(g.material.transparent);assert.equal(g.material.depthWrite,false);assert.equal(g.material.forceSinglePass,true);
  r.dispose();assert.equal(ls[0].intensity,0);assert.equal(root.children.length,0);
 }
});
test('Every exported detail stays inside its original physical footprint, including casters',async()=>{
 const root=new T.Group(),r=attachStaseService278(T,root,mats(),L.DRESS_PROPS,{compact:true,fetchImpl});
 await r.ready;const seen=new Set(),[A,B,C]=STASE_SERVICE_ORIGIN;
 root.getObjectByName('M13 / matériel du hall de stase').traverse(o=>{if(!o.isMesh)return;const p=o.geometry.getAttribute('position');
 for(let i=0;i<p.count;i++){
  const [x,y,z]=[A+p.getX(i),B+p.getY(i),C+p.getZ(i)];
  const s=sites.find(s=>Math.abs(s.x-x)<=s.w/2+.002&&Math.abs(s.z-z)<=s.d/2+.002&&y>=s.y-.002&&y<=s.y+s.h+.002);
  assert.ok(s,JSON.stringify([x,y,z]));seen.add(s.id);
 }});assert.equal(seen.size,5);r.dispose();
});
test('The missing download fallback keeps all five sites occupied',async()=>{
 const root=new T.Group(),r=attachStaseService278(T,root,mats(),L.DRESS_PROPS,{fetchImpl:async()=>({ok:false})});
 assert.equal(await r.ready,false);assert.equal(r.stats().mode,'native');assert.ok(r.stats().batches>=20);r.dispose();assert.equal(root.children.length,0);
});
test('Direct ground route to both stasis objectives remains open for both heroes',()=>{
 for(const hero of ['ghju','lylu']){
  const game=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal());
  game.nextWave=-1;game.configureWeaponAccess({mode:'campaign',level:13,characterId:hero});
  Object.assign(game.player,{x:-79,z:-19.7,elevation:8,grounded:true,verticalSpeed:0});
  for(const z of [-27,-38]){
   for(let f=0;f<450;f++){const dz=z-game.player.z;if(Math.abs(dz)<.14)break;const yaw=dz<0?0:Math.PI;game.step(1/60,{x:0,z:-Math.min(1,Math.abs(dz)*2.7),yaw,moveYaw:yaw});}
   assert.ok(Math.abs(game.player.z-z)<.25,JSON.stringify([hero,z,game.player.z]));assert.ok(Math.abs(game.player.elevation-8)<.04);
  }
 }
});
