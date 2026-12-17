import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {makeM01StockV71,STOCK71,seesStock71} from '../dist/m01bis-stock-v71.js';
import {attachM01LivedIn} from '../dist/m01bis-lived-in.js';
import {HANGAR_EVAC} from '../dist/m01bis-lived-in-plan.js';
import {canOccupy} from '../dist/m01bis-world.js';

const flags=[true,true,true,true,true,true,true,true,true,true];
test('Le décor de la réserve ne traverse pas le pilier ni l’allée',()=>{
 for(const low of [false,true]){
  const stock=makeM01StockV71(T,{low}),b=new T.Box3().setFromObject(stock.root);
  assert.equal(STOCK71.features.length,10);
  assert(b.min.x>-12.75&&b.max.x<-10.70);
  assert(b.min.z>-34.32&&b.max.z<-31.8);
  assert.equal(stock.root.children.length,3);
  assert(stock.root.children.every(m=>m.isMesh&&m.geometry.index));
 }
 for(let z=-31.7;z>-36.6;z-=.12)assert(canOccupy(-9.24,z,.34,...flags));
});
test('Les ajouts sur le râtelier tiennent dans son obstacle d’origine',()=>{
 const scene=new T.Scene(),layer=attachM01LivedIn(T,scene,'station');
 const [x,z,hx,hz]=HANGAR_EVAC[0],parts=layer.children[1].children.filter(m=>Math.abs(m.geometry.boundingSphere.center.x-x)<.4&&Math.abs(m.geometry.boundingSphere.center.z-z)<.4);
 assert.equal(parts.length,2);
 for(const m of parts){
  m.geometry.computeBoundingBox();const {min,max}=m.geometry.boundingBox;
  assert(min.x>=x-hx&&max.x<=x+hx);
  assert(min.z>=z-hz&&max.z<=z+hz);
 }
});
test('Moins de mémoire géométrique nette qu’en V70, décor ajouté inclus',()=>{
 const kinds=['station','street','annex','west','viaduc','a3','archives','greenhouse'];
 for(const [low,baseline] of [[true,3439584],[false,5134320]]){
  let bytes=makeM01StockV71(T,{low}).stats().packing.reduce((n,p)=>n+p.after,0);
  for(const k of kinds)attachM01LivedIn(T,new T.Group(),k,{low}).traverse(m=>{
   if(!m.isMesh)return;
   assert.equal(m.geometry.index?.count??m.geometry.attributes.position.count,m.userData.packing.source);
   bytes+=m.userData.packing.after;
  });
  assert(bytes<baseline*.65);
 }
});
test('Les surfaces et matières partagent les six cartes existantes',async()=>{
 const source={materials:Array.from({length:3},()=>({map:new T.Texture(),normalMap:new T.Texture()})),ready:Promise.resolve(true)};
 const stock=makeM01StockV71(T,{source});assert(await stock.ready);
 for(const [i,m] of stock.root.children.entries()){
  assert.strictEqual(m.material.map,source.materials[i].map);
  assert.strictEqual(m.material.normalMap,source.materials[i].normalMap);
 }
 assert(seesStock71(-9.24,-35.35));assert(!seesStock71(0,19));
});
