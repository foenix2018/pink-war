import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {campaignPolishedTrim} from '../dist/campaign-polished-trim.js';
import {createObjectiveStation} from '../dist/physical-objectives.js';
import {furnitureParts,planM14Furniture,renderFurnitureList} from '../dist/m14-room-props.js';
import * as L from '../dist/m14-layout.js';

test('polish is opt-in by function and reuses a compact HDR probe',()=>{
 const a=campaignPolishedTrim(T,'instrument',{compact:true});
 assert.equal(a,campaignPolishedTrim(T,'instrument',{compact:true}));
 assert.notEqual(a,campaignPolishedTrim(T,'machined',{compact:true}));
 assert.ok(a.metalness>.9&&a.roughness<.25&&a.envMap.type===T.HalfFloatType);
 assert.throws(()=>campaignPolishedTrim(T,'strip everything'),RangeError);
 const scene=new T.Group();
 for(const [label,chapter,polished] of [
  ['Tourner la vanne',12,'machined'],['Synchroniser GAB-1',16,'instrument'],
  ['Ouvrir le sas HELIX',4,null],['Récupérer les ressources',17,null],['Tenir la chambre',19,null],
 ]){
  const it={id:'test-'+chapter,x:0,z:0,label};
  const {root}=createObjectiveStation(T,scene,it,{chapter,low:true});
  assert.equal(root.userData.polishRole??null,polished);
  const hits=root.children.filter(o=>o.material?.userData?.pwPolishRole);
  assert.equal(hits.length,polished?1:0);
 }
});
test('precision instruments and hygiene parts alone are polished in authored furniture',()=>{
 const plan=L.chapterSpaces(),list=planM14Furniture(plan);
 const roles=new Set();
 for(const p of list)for(const a of furnitureParts(p).filter(a=>a.m.startsWith('polished-'))){
  assert.ok(['relay','mapping','optics','samples'].includes(p.type));
  assert.ok(a.w<.50&&a.h<.2);
  roles.add(a.m);
 }
 assert.ok(roles.has('polished-machined')&&roles.has('polished-instrument'));
 const root=new T.Group(), steel=new T.MeshStandardMaterial(), geo={box:new T.BoxGeometry(),cyl:new T.CylinderGeometry(.5,.5,1,8)};
 const g=renderFurnitureList(T,list,{geo,mats:{steel},mesh(b,m,x,y,z){const o=new T.Mesh(b,m);o.position.set(x,y,z);root.add(o);return o;}});
 assert.ok(root.children.some(o=>o.material?.userData?.pwPolishRole));
 assert.ok(root.children.some(o=>o.material?.name?.includes('patinés')));
 assert.ok(g.batches<=28);
 g.dispose();
});
