import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {pathGrade,height,COLLISIONS,START} from '../dist/m19bis-layout.js';
import {approachRockRings,approachFringeSites,attachApproachFringe,finishCitadelSilhouette} from '../dist/m19bis-approach-finish.js';

test('la bande de végétation reste hors des deux axes et tient en un seul lot',()=>{
 const scene=new T.Scene(),start=COLLISIONS.length;
 const full=attachApproachFringe(T,scene,{height,pathGrade}),low=attachApproachFringe(T,scene,{height,pathGrade,low:true});
 assert.ok(full.stats.patches>20&&full.stats.triangles<900);
 assert.ok(low.stats.triangles<full.stats.triangles&&low.stats.batches===1);
 assert.ok(approachFringeSites(pathGrade).every(s=>pathGrade(s.x,s.z)>=3.07&&pathGrade(s.x,s.z)<=11.8));
 assert.equal(COLLISIONS.length,start);assert.equal(START.z,23.5);
});
test('le contraste de la citadelle ne modifie pas les matériaux partagés avec les secteurs jouables',()=>{
 const a=new T.Group(),b=new T.Group(),m=new T.MeshStandardMaterial({color:0x68707a});
 const sample=new T.Mesh(new T.BoxGeometry(),m),flag=new T.Mesh(new T.PlaneGeometry(),m);
 a.add(sample);b.add(flag);const result=finishCitadelSilhouette(T,a,b);
 assert.notEqual(sample.material,m);assert.equal(sample.material,flag.material);assert.equal(result.materials,1);
 assert.equal(m.fog,true);assert.equal(sample.material.fog,false);
 m.map=new T.Texture();result.syncMaps();assert.equal(sample.material.map,m.map);
});
test('des rochers asymétriques et sans strates empilées restent dans leur volume initial',()=>{
 const args=[3,6,9,10,7,8,2],rings=approachRockRings(...args);
 assert.deepEqual(rings,approachRockRings(...args));
 assert.equal(rings.length,6);
 assert.ok(rings.flat().every(([x,y,z])=>Math.abs(x-3)<=5&&y>=5.28&&y<=13&&Math.abs(z-9)<=4));
 const span=r=>Math.max(...r.map(p=>p[0]))-Math.min(...r.map(p=>p[0]));
 assert.ok(span(rings[1])>span(rings[3])&&span(rings[3])>span(rings[5]));
 assert.notDeepEqual(rings,approachRockRings(...args.slice(0,6),3));
});
