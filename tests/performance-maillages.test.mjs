import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import * as T from '../dist/vendor/three.core.min.js';
import {createNeonFixtures} from '../dist/neon-fixtures.js';
import {createShootingRangeArt} from '../dist/shooting-range-art.js';
import {batchStaticGeometry} from '../dist/static-geometry-batch.js';
import {CHAPTER_ROUTES} from '../dist/hideout-state.js';

const triangles=o=>(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.count??1);

for(const [low,radial] of [[true,6],[false,8]])test('physical neon retains its exposed facets and drops buried surfaces, '+radial+' sides',()=>{
 const kit=createNeonFixtures(T,new T.Group(),{low});
 kit.bar([1.7,.1,.07],[0,2,0],[0,0,0],0x25baff,undefined,1);
 kit.build();
 const family=name=>kit.root.children.filter(o=>o.name==='Néon / '+name);
 for(const name of ['verre','tubes']){
  const [tube,ends]=family(name);
  assert.equal(tube.geometry.parameters.openEnded,true);
  assert.equal(tube.geometry.parameters.radialSegments,radial);
  assert.equal(ends.geometry.parameters.thetaLength,Math.PI/2);
  assert.equal(ends.geometry.parameters.heightSegments,2);
  assert.equal(triangles(tube)+triangles(ends),8*radial);
  assert.equal(ends.count,2);
  const a=new T.Matrix4(),b=new T.Matrix4(),normal=new T.Vector3(0,1,0);
  ends.getMatrixAt(0,a);ends.getMatrixAt(1,b);
  assert.ok(normal.clone().transformDirection(a).dot(normal.clone().transformDirection(b))<-.999);
 }
 assert.equal(kit.stats().batches,8);
 assert.equal(kit.stats().triangles,24*radial+38);
 assert.deepEqual(kit.fixtures[0].centre,[0,2,0]);
 kit.dispose();
});

test('static scenery batches by local cell, preserves triangles and excludes animated objects',()=>{
 const root=new T.Group(),m=new T.MeshStandardMaterial(),g=new T.BoxGeometry();
 for(const x of [1,2,3,31,32,33,4]){
  const o=new T.Mesh(g,m);o.position.x=x;o.name=x===4?'moving':'fixed';root.add(o);
 }
 const removed=[];
 const result=batchStaticGeometry(T,root,{sector:28,include:o=>o.name==='fixed',onMerge:o=>removed.push(o)});
 assert.deepEqual(result,{input:6,output:2,savedDraws:4});
 assert.equal(removed.length,6);
 assert.equal(root.children.length,3);
 assert.equal(root.children.reduce((sum,o)=>sum+triangles(o),0),84);
 assert.equal(root.children.filter(o=>o.name==='moving').length,1);
});

test('the real range merges fixed architecture, not targets or the console/collision lists',()=>{
 const art=createShootingRangeArt(T,new T.Scene(),{low:true}),s=art.stats().architectureBatch;
 assert.ok(s.input>=40&&s.savedDraws>=25);
 assert.equal(s.savedDraws,s.input-s.output);
 assert.equal(art.root.children.filter(o=>o.name==='Stand / architecture groupée par travée').length,s.output);
 assert.ok(art.root.children.some(o=>o.userData.switchVariant==='touch'));
 assert.ok(art.root.children.some(o=>o.name==='Tablette de préparation'));
 assert.ok(art.obstacles.length>60);
 art.dispose();
});

test('all twenty campaign routes resolve to a scoped environment optimization',()=>{
 const url=p=>new URL('../dist/'+p,import.meta.url),read=p=>readFileSync(url(p),'utf8');
 function dependencies(boot){
  const done=new Set(),pending=[boot];
  while(pending.length){
   const f=pending.pop();if(done.has(f)||f.includes('/')||!existsSync(url(f)))continue;
   done.add(f);
   for(const hit of read(f).matchAll(/['"]\.\/([^?'"]+\.js)(?:\?[^'"]*)?['"]/g))pending.push(hit[1]);
  }
  return done;
 }
 for(const [chapter,path] of Object.entries(CHAPTER_ROUTES)){
  const level=Number(chapter),boot=({1:'vesper-combat',2:'level2-test',5:'ligne9'})[chapter]??'niveau'+chapter;
  assert.ok(read(path).includes(boot+'.js'),path);
  const files=dependencies(boot+'.js');
  if(level===7){assert.ok(files.has('m07-forest-depth.js'));assert.match(read('m07-forest-depth.js'),/Math.max\(r1,r2\)<=\.16\?5/);}
  else if(level<=11)assert.ok(files.has('neon-fixtures.js'),path);
  else {assert.ok(files.has('m'+level+'-art.js'));assert.match(read('m'+level+'-art.js'),/geo.cyl=new T.CylinderGeometry\(1,1,1,compact\?10:12\)/);}
 }
 assert.ok(dependencies('planque.js').has('hideout-doors.js'));
 assert.ok(dependencies('game.js').has('neon-fixtures.js'));
});
