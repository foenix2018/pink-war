import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ARCH74,makeM01RescueArchV74,seesArch74} from '../dist/m01bis-rescue-arch-v74.js';
import {attachM01Edges} from '../dist/m01bis-edge.js';
import {attachAnnexCare} from '../dist/m01bis-annex-care.js';
import {canOccupy,stepStation,OPENING} from '../dist/m01bis-world.js';

test('L’embrasure reste libre, nouvelles plaques au ras du sol',()=>{
 const detail=makeM01RescueArchV74(T);
 assert.equal(ARCH74.features.length,10);
 assert.equal(detail.root.children.length,4);
 for(const m of detail.root.children){
  const a=m.geometry.attributes.position;
  for(let i=0;i<a.count;i++){
   const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
   assert(z>-49.40&&z<-46.48);
   if(x>ARCH74.clearX[0]&&x<ARCH74.clearX[1])assert(y<.09);
  }
 }
 for(const z of [-47.0,-48.12,-49.35,-50.34,-51.24,-52.7,-53.5])assert(canOccupy(27.93,z,.29,true,true,true));
 assert.deepEqual(OPENING[8].at,[27.93,-48.52]);
 assert.equal(stepStation(8,{x:27.65,z:-47.98},true),9);
 assert.equal(stepStation(9,{x:27.93,z:-53.5}),10);
});
test('Les reprises maçonnées et le mobilier utilisent moins de mémoire malgré l’arche ajoutée',()=>{
 for(const [low,baseline] of [[true,4727712],[false,5408304]]){
  let bytes=makeM01RescueArchV74(T,{low}).stats().packing.reduce((n,x)=>n+x.after,0);
  const spend=m=>{if(m.isMesh){const a=m.geometry;bytes+=Object.values(a.attributes).reduce((n,nv)=>n+nv.array.byteLength,0)+(a.index?.array.byteLength??0);}};
  for(const key of ['station','street','west','bridge','a3','archives'])attachM01Edges(T,new T.Group(),key).traverse(spend);
  attachAnnexCare(T,new T.Group(),{low}).root.traverse(spend);
  assert(bytes<baseline*.31);
 }
});
test('L’accès est masqué depuis la caserne et les zones lointaines ; pas de nouvelle texture',async()=>{
 const source={materials:Array.from({length:3},()=>({map:new T.Texture(),normalMap:new T.Texture()})),ready:Promise.resolve(true)};
 const detail=makeM01RescueArchV74(T,{source});assert(await detail.ready);
 for(let i=0;i<3;i++)assert.equal(detail.root.children[i].material.map,source.materials[i].map);
 assert(detail.root.children.every(m=>m.isMesh));
 assert(!seesArch74(2,19));
 assert(seesArch74(27,-47.5));
 assert(!seesArch74(40,-75));
});
