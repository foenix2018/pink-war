import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.core.min.js';
import {CAMPAIGN_EXTERIORS,gradeExteriorRock,applyExteriorAtmosphere,createBeddingGrade} from '../dist/campaign-exterior-profiles.js';
import {distantRelief} from '../dist/m15-environment.js';

test('prologue and all twenty campaign chapters have separate geology and sky grades',()=>{
 assert.deepEqual(Object.keys(CAMPAIGN_EXTERIORS).map(Number),Array.from({length:21},(_,i)=>i));
 const profiles=Object.values(CAMPAIGN_EXTERIORS);
 assert.equal(new Set(profiles.map(p=>p.rock)).size,21);
 assert.equal(new Set(profiles.map(p=>p.sky.join(','))).size,21);
 for(const p of profiles)assert.ok(p.sky.length===4&&p.strength<.65&&p.photo>.7);
});
test('bedding does not color the authored paths or alter its material maps',()=>{
 const source=new T.Color(0x99949a),at=[13,44,-27],stone=new T.MeshStandardMaterial({color:0x80766b});
 const map=new T.Texture();stone.map=map;stone.normalMap=map;
 for(const i of [6,11,15,20]){
  const grade=createBeddingGrade(T,i);
  assert.deepEqual(grade(source,...at,false).toArray(),source.toArray());
  assert.notDeepEqual(grade(source,...at,true).toArray(),source.toArray());
  assert.notDeepEqual(grade(source,14,47,19,true).toArray(),grade(source,...at,true).toArray());
 }
 gradeExteriorRock(T,15,stone);assert.equal(stone.map,map);assert.equal(stone.normalMap,map);
});
test('panorama tint preserves weather geometry, fog distance and other render modes',()=>{
 const scene=new T.Scene();scene.background=new T.Color(0x718984);scene.fog=new T.Fog(0x757572,12,190);
 applyExteriorAtmosphere(T,scene,15);assert.equal(scene.fog.far,190);
 const sky=new T.Mesh(new T.SphereGeometry(3),new T.MeshBasicMaterial({map:new T.Texture()})),map=sky.material.map;
 applyExteriorAtmosphere(T,scene,19,{sky,photo:true});assert.equal(sky.material.map,map);
 assert.equal(sky.material.color.getHex(),CAMPAIGN_EXTERIORS[19].dome);
});
test('the C-01 glacial silhouette stays completely beyond the physical mountain grid',()=>{
 for(let z=-190;z<=190;z+=19)for(let x=-190;x<=190;x+=19)assert.equal(distantRelief(x,z),0);
 assert.ok(distantRelief(-164,-288)>80);assert.ok(distantRelief(-21,-314)>100);
});
