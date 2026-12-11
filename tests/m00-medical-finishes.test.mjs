import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {readFileSync} from 'node:fs';
import {createTilleulsDecor} from '../dist/m00-medical-finishes.js';
import {PREQUEL} from '../dist/prequel-story.js';
test('Tilleuls finishes are batched, outside cradle sightlines, and dispose cleanly',()=>{
 const ward=new T.Group(),r=createTilleulsDecor(T,ward,{compact:true}),hi=createTilleulsDecor(T,new T.Group());
 assert.equal(r.stats().areas,3);assert.ok(r.stats().draws<=10);
 assert.ok(r.stats().triangles<=3200&&r.stats().triangles<hi.stats().triangles);
 ward.updateMatrixWorld(true);
 const ray=new T.Raycaster();
 for(const start of [[-.35,2.04,3.7],[-.08,2.04,.75]])for(const x of [-2.7,-2.2,-1.7,0,1.7,2.2,2.7])for(const y of [1.05,1.88,2.55]){
  const a=new T.Vector3(...start),dir=new T.Vector3(x,y,-9.63).sub(a);ray.far=dir.length();ray.set(a,dir.normalize());
  assert.equal(ray.intersectObject(r.group,true).length,0);
 }
 r.dispose();hi.dispose();assert.equal(ward.children.length,0);
});
test('the archive has optional fixed illustrations and retains the ten original entries',()=>{
 assert.equal(PREQUEL.length,10);const items=PREQUEL.filter(p=>p.detail);
 assert.deepEqual(items.map(p=>p.id),['vesper','janus','caserne','mise-a-jour','evacuation','tilleuls','resistance','signal']);
 assert.match(items.find(x=>x.id==='tilleuls').image,/05-separation.webp$/);
 for(const item of items){
  const path=item.detail.image;assert.match(path,/^\.\/art\/prologue\/.+\.webp$/);
  const raw=readFileSync(new URL('../dist/'+path.slice(2),import.meta.url));
  assert.equal(raw.toString('ascii',8,12),'WEBP');assert.ok(raw.length<1e5);
 }
 const html=readFileSync(new URL('../dist/prologue.html',import.meta.url),'utf8');
 assert.match(html,/<details id="prequel-detail"[^>]+hidden/);
 assert.doesNotMatch(html,/<canvas|<video/);
});
