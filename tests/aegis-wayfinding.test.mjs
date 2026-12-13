import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {compactAegisPlateSize,paintAegisPlate,aegisPlateFace} from '../dist/aegis-wayfinding.js';
import {createHideoutDistrictArt,DISTRICT_PORTALS} from '../dist/hideout-district-art.js';

test('AEGIS signage shrinks the visible area without over-shrinking existing small identity plates',()=>{
 for(const old of [[4.34,.46],[3.9,.62],[3.58,.62],[3,.62],[2.72,.298],[1.55,.29],[1.28,.35]]){
  const [w,h]=compactAegisPlateSize(...old);
  assert.ok(w<old[0]*.85&&h<old[1]*.8);
  assert.ok(w>=1&&h>=.15);
  if(old[0]>=3)assert.ok(w*h<old[0]*old[1]*.35);
 }
});

const fakeCanvas=()=>{
 const commands=[];
 const ctx={commands,scale(){},createLinearGradient(){return {addColorStop(){}};},fillRect(){},strokeRect(){},fillText(...args){commands.push(args);}};
 return {ctx,getContext:()=>ctx};
};
test('the modern plaque keeps the original title and subtitle; its emission is restrained',()=>{
 const {ctx}=fakeCanvas();
 paintAegisPlate(ctx,480,88,{title:'RÉFECTOIRE',subtitle:'CUISINE COLLECTIVE',code:'02'});
 assert.deepEqual(ctx.commands.map(a=>a[0]),['02','RÉFECTOIRE','CUISINE COLLECTIVE']);
 assert.ok(ctx.commands.every(([,x,y,width])=>x>0&&x+width<=480&&y>0&&y<88));
 const previous=globalThis.document;globalThis.document={createElement:()=>fakeCanvas()};
 try{
  const face=aegisPlateFace(T,{title:'ARCHIVES DU REFUGE',subtitle:'INDEX ET TÉMOIGNAGES',w:1.215,h:.327,low:true});
  assert.equal(face.geometry.parameters.width,1.215);
  assert.equal(face.material.side,T.FrontSide);
  assert.equal(face.material.map,face.material.emissiveMap);
  assert.ok(face.material.emissiveIntensity<.4);
  assert.equal(face.material.map.image.width,320);
  face.geometry.dispose();face.material.map.dispose();face.material.dispose();
 } finally{globalThis.document=previous;}
});
test('all three Rue des Passerelles entry plaques remain centred above their original doorways',()=>{
 const previous=globalThis.document;globalThis.document={createElement:()=>fakeCanvas()};
 try {
  const view=createHideoutDistrictArt(T,{low:true});
  for(const p of DISTRICT_PORTALS){
   const face=view.root.getObjectByName('Signalétique / '+p.title);
   assert.ok(face,p.title);
   assert.equal(face.position.x,p.x);
   const {width,height}=face.geometry.parameters;
   assert.ok(width<(p.width-.42)*.8);
   assert.ok(face.position.y-height/2>2.4);
  }
  view.dispose();
 } finally{globalThis.document=previous;}
});
