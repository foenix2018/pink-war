import test from 'node:test';
import assert from 'node:assert/strict';
import {AREAS,DOORS,INTERACTIONS,buildCollisions} from '../dist/m08-layout.js';
import {JANUS_CANOPY,partitionJanusDeck,overlapsJanus,janusRainShelterAt} from '../dist/m08-junctions.js';
import {janusRoofBands} from '../dist/m08-joint-roofs.js';
import {moveInArena} from '../dist/game-logic.js';
import {GALLERY_LANE,GALLERY_DRAINS,GALLERY_VENTS,GALLERY_PRACTICALS,planGalleryDeck,renderGalleryFitout} from '../dist/m08-gallery-pass.js';
const gallery=AREAS.find(a=>a.id==='galerie');
test('the satin gallery route replaces prior floor without overlap or orphan panel',()=>{
 const part=partitionJanusDeck(AREAS,DOORS),p=planGalleryDeck(part.spine);
 assert(p.panels.length>=30);
 const area=r=>(r.x2-r.x1)*(r.z2-r.z1);
 assert(p.panels.reduce((s,r)=>s+area(r),0)>area(GALLERY_LANE)*.985);
 for(const [i,t] of p.panels.entries()){
  assert(!p.spine.some(r=>overlapsJanus(r,t)));
  assert(!p.panels.slice(i+1).some(r=>overlapsJanus(r,t)));
 }
 for(const x of [-30,-19,0,9,24,33,38])assert(p.panels.some(t=>t.x1<x&&t.x2>x&&t.z1<-48&&t.z2>-48));
});
test('drains fall under the real sky slot; lamps, return ducts and the canopy do not close it',()=>{
 for(const r of GALLERY_DRAINS)assert.equal(janusRainShelterAt([gallery],(r.x1+r.x2)/2,(r.z1+r.z2)/2),-Infinity);
 for(const l of GALLERY_PRACTICALS){
  const hz=l.roof===9?1.83:1.30;
  if(l.roof===9)assert(janusRoofBands(gallery).some(b=>l.z-hz>b.from&&l.z+hz<b.to));
  else assert(Math.abs(l.x-JANUS_CANOPY.gallery.x)+.8<JANUS_CANOPY.gallery.hx&&Math.abs(l.z-JANUS_CANOPY.gallery.z)+hz<JANUS_CANOPY.gallery.hz);
 }
 for(const v of GALLERY_VENTS)assert(janusRoofBands(gallery).some(b=>v.z-1.10>b.from&&v.z+1.10<b.to));
 const M=new Proxy({},{get:(_,p)=>p}),floor=[];
 assert.deepEqual(renderGalleryFitout({M,piece(){},floorRect:(...args)=>floor.push(args),low:true}),{lamps:4,vents:3,drains:4});
 assert(floor.every(([m,a,b,c,d,y])=>a<b&&c<d&&y<.021));
});
test('all three tested walking lines remain clear through the existing supervision junction',()=>{
 const colliders=buildCollisions({open:['securite','archives','galerie']});
 for(const z of [-49.6,-48,-46.4])for(const s of [-1,1]){
  const p={x:s===1?-31:43,z,elevation:0,grounded:true};
  for(let i=0;i<740;i++)moveInArena(p,s*.1,0,.53,colliders);
  assert(Math.abs(p.x-(s===1?43:-31))<.035,JSON.stringify(p));
 }
 assert(INTERACTIONS.some(o=>o.id==='doc-kessler'));
});
