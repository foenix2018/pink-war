import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {replaceHideoutBathroom} from '../dist/hideout-bathroom-renovation.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {createRefugeTraversal,extendRefugeLayout,REFUGE_STAIRS,stairY,REFUGE_DECKS} from '../dist/aegis-refuge-layout.js';
import {FORUM_BRIDGE_STAIR,forumStairHeight,FORUM_BRIDGE_DECKS} from '../dist/aegis-forum-bridge.js';
import {upperStairHeight,UPPER_GALLERY_FLIGHTS,UPPER_GALLERY_DECKS,UPPER_GALLERY_POSTS} from '../dist/aegis-upper-gallery-layout.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {makeUpperGallery} from '../dist/aegis-upper-gallery-art.js';
import {footprintContains} from '../dist/world-collision.js';
import * as T from '../dist/vendor/three.webgpu.min.js';
function layout(){
 const l=JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
 replaceHideoutBathroom([],l);extendAegisLayout(l);extendRefugeLayout(l);normalizeDistrictPlan(l);return l;
}
test('all seven flights have continuous support and clear headroom at three lines on every tread',()=>{
 const l=layout(),t=createRefugeTraversal();
 const flights=UPPER_GALLERY_FLIGHTS.map(s=>({id:s.id,steps:s.steps,at:(a,u)=>{const x=s.x0+(s.x1-s.x0)*a;return [x,s.z+u,upperStairHeight(s,x)];}}));
 const s=FORUM_BRIDGE_STAIR;
 flights.push({id:s.id,steps:s.steps,at:(a,u)=>{const z=s.zBottom+(s.zTop-s.zBottom)*a;return [s.x+u,z,forumStairHeight(z)];}});
 for(const c of REFUGE_STAIRS)flights.push({id:c.id,steps:c.steps,at:(a,u)=>{const z=c.z1-(c.z1-c.z0)*a;return [c.x+u,z,stairY(c,z)];}});
 let samples=0;
 for(const f of flights)for(let i=0;i<f.steps;i++)for(const u of [-.40,0,.40]){
  const [x,z,y]=f.at((i+.5)/f.steps,u);samples++;
  assert.ok(t.surfaces(x,z).some(q=>q.id===f.id&&Math.abs(q.height-y)<1e-4));
  const occluder=l.colliders.find(b=>!b.noCollision&&!b.trigger&&footprintContains(b,x,z,.23)&&(b.y||0)<y+1.9&&(b.y||0)+b.height>y+.05&&!b.kind.includes('stair-rail'));
  assert.equal(occluder,undefined,JSON.stringify({flight:f.id,x,y,z,occluder}));
 }
 assert.equal(samples,459);
});
test('the boulevard joins the forum over its full accessible width without removing courtyard protection',()=>{
 const n=createHideoutNavigation(layout());
 const y=0,from=z=>x=>({x,z,elevation:y});
 for(const x of [-25.7,-23,-21,-19,-17,-14,-10])
  assert.ok(n.clear(from(16.18)(x),from(17.92)(x)),x);
 for(const x of [-8,-5,2])
  assert.equal(n.clear(from(16.18)(x),from(17.92)(x)),false,x);
});
test('the belvedere has four short supports seated above the old roof and inside the new deck',()=>{
 const l=layout(),outer=UPPER_GALLERY_DECKS.find(d=>d.id==='appartement-belvedere');
 const ps=UPPER_GALLERY_POSTS.filter(([wing,,,y])=>wing==='home'&&y>3);
 assert.equal(ps.length,4);
 for(const [,x,z,base,top] of ps){
  assert.ok(x>outer.x1&&x<outer.x2&&z>outer.z1&&z<outer.z2);
  assert.equal(top,outer.y);
  assert.ok(l.colliders.some(b=>b.kind==='Toiture complète'&&footprintContains(b,x,z)&&Math.abs(b.y+b.height-base)<.018));
  assert.ok(l.colliders.some(b=>b.kind==='upper-gallery-column'&&b.x===x&&b.z===z&&b.y===base));
 }
});
test('compact and standard visual meshes both bridge the 25 mm boulevard seam',()=>{
 const gray=new T.MeshStandardMaterial(),m=new Map([['Métal brossé',gray],['Acier patiné',gray],['Sol graphite',gray],['Béton sombre',gray]]);
 const y=(g,x,z)=>new T.Raycaster(new T.Vector3(x,1,z),new T.Vector3(0,-1,0)).intersectObject(g.root,true).find(h=>h.point.y<.03)?.point.y;
 for(const low of [true,false]){
  const g=makeUpperGallery(T,m,{low});g.root.updateMatrixWorld(true);
  for(const x of [-25.7,-19,-10]){
   const before=y(g,x,16.84),after=y(g,x,17.16);
   assert.ok(Number.isFinite(before)&&Number.isFinite(after),JSON.stringify({x,low,before,after}));
   assert.ok(before>-.027&&before<-.012,JSON.stringify({x,low,before,after}));
   assert.ok(after>-.003&&after<.003);
  }
  g.dispose();
 }
});
