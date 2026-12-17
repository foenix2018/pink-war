import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {SERVICE73,makeM01ServicePassageV73,seesService73} from '../dist/m01bis-service-passage-v73.js';
import {attachM01CivilInfra} from '../dist/m01bis-civil-infra.js';
import {canOccupy,stepStation} from '../dist/m01bis-world.js';

test('La desserte reste libre, ses nouveaux aménagements verticaux sont en rive',()=>{
 const detail=makeM01ServicePassageV73(T);
 assert.equal(SERVICE73.features.length,10);
 assert.equal(detail.root.children.length,4);
 for(const m of detail.root.children){
  const a=m.geometry.attributes.position;
  for(let i=0;i<a.count;i++){
   const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
   assert(x>9.2&&x<15.75);
   if(z>SERVICE73.clearZ[0]&&z<SERVICE73.clearZ[1])assert(y<.027);
  }
 }
 for(const x of [10.5,12,13,14.2,15.2,16.3,17.4])assert(canOccupy(x,-41.65,.34,true,true));
 assert.equal(stepStation(7,{x:16.5,z:-41.65}),8);
});
test('Les quatre ensembles de serrurerie et le passage ajouté pèsent moins que la base',()=>{
 for(const [low,baseline] of [[true,1052568],[false,1212552]]){
  let bytes=makeM01ServicePassageV73(T,{low}).stats().packing.reduce((n,x)=>n+x.after,0);
  for(const key of ['yard','hangar','street','viaduct']){
   const group=attachM01CivilInfra(T,new T.Group(),key,{low});
   for(const m of group.children){
    const g=m.geometry,d=m.userData.packing;
    assert.equal(g.index?.count??g.attributes.position.count,d.source);
    bytes+=d.after;
   }
  }
  assert(bytes<baseline*.75);
 }
});
test('Balisage sans lumière dynamique, trois paires de cartes déjà en mémoire',async()=>{
 const source={materials:Array.from({length:3},()=>({map:new T.Texture(),normalMap:new T.Texture()})),ready:Promise.resolve(true)};
 const detail=makeM01ServicePassageV73(T,{source});
 assert(await detail.ready);
 for(let i=0;i<3;i++)assert.equal(detail.root.children[i].material.map,source.materials[i].map);
 assert(detail.root.children.every(m=>m.isMesh));
 assert(!seesService73(0,19));
 assert(seesService73(14,-41.65));
 assert(!seesService73(25,-59));
});

test('Le quartier visible à travers la desserte ouverte ne surgit plus au milieu du passage',async()=>{
 const {m01SceneryVisibility}=await import('../dist/m01bis-preload.js');
 assert(m01SceneryVisibility(4.2,-40.05,{serviceOpen:true}).street);
 assert(!m01SceneryVisibility(4.2,-40.05).street);
 assert(!m01SceneryVisibility(4.2,-35,{serviceOpen:true}).street);
 assert(m01SceneryVisibility(10,-41.65).street);
});
