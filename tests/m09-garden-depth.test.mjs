import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DATA,walkSurfaces,linkEnds} from '../dist/m09-layout.js';
import {plannedHangingGardens,CULTURE_TOWERS,GARDEN_PHOTO_SKY,createHangingGardens} from '../dist/m09-garden-depth.js';
import * as T from '../dist/vendor/three.webgpu.min.js';
test('hanging cultures cover all ten terraces below player floor and clear link ends',()=>{
 for(const low of [false,true]){
  const rows=plannedHangingGardens({low});
  assert.equal(new Set(rows.map(r=>r.platform)).size,10);
  for(const r of rows){
   const p=DATA.platforms.find(p=>p.id===r.platform);
   assert.ok(p.y-r.y>3&&Math.abs(Math.hypot(r.x-p.x,r.z-p.z)-p.r)<.17);
   for(const l of DATA.links.filter(l=>l.a===p.id||l.b===p.id)){
    const [a,b]=linkEnds(l),v=l.a===p.id?b:a;
    const an=Math.atan2(v.z-p.z,v.x-p.x)-r.a;
    assert.ok(Math.abs(Math.atan2(Math.sin(an),Math.cos(an)))>.12+Math.atan2(l.width+2,p.r));
   }
  }
 }
});
test('water towers are outside the paths and old level decks, with a small photographic sky',()=>{
 for(const p of CULTURE_TOWERS){
  assert.ok(DATA.platforms.every(q=>Math.hypot(p.x-q.x,p.z-q.z)>p.r+q.r+3));
  for(let i=0;i<8;i++){const a=i*Math.PI/4;assert.deepEqual(walkSurfaces(p.x+Math.cos(a)*p.r,p.z+Math.sin(a)*p.r,1),[]);}
 }
 const img=readFileSync(new URL('../dist/'+GARDEN_PHOTO_SKY.slice(2),import.meta.url));
 assert.equal(img.toString('ascii',8,12),'WEBP');assert.ok(img.length>6000&&img.length<36_000);
});
test('mobile ornaments merge into at most six disposable batches without more lights',()=>{
 const scene=new T.Scene(),styles=new Map(['wetstone','steel','bronze','soil'].map(k=>[k,new T.MeshStandardMaterial()]));
 const depth=createHangingGardens(T,scene,styles,{low:true}),s=depth.stats();
 assert.ok(s.troughs>=50);assert.ok(s.creepers>=75);
 assert.ok(s.triangles<31900);assert.equal(s.batches,6);assert.ok(s.planterFeeds>=135&&s.seals>25&&s.shades===14);
 assert.equal(scene.children.length,6);
 assert.ok(scene.children.every(x=>x.isMesh));depth.dispose();assert.equal(scene.children.length,0);
});
