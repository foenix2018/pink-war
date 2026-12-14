import test from 'node:test';
import assert from 'node:assert/strict';
import {AREAS,DOORS,FLOORS,buildCollisions,createTraversal} from '../dist/m08-layout.js';
import {partitionJanusDeck,overlapsJanus,janusRouteSurfaceAt,renderJanusThresholds,janusLinkColliders} from '../dist/m08-junctions.js';
import {segmentBox} from '../dist/world-collision.js';

test('le nouveau sol remplace les anciennes plaques sans double surface',()=>{
 const p=partitionJanusDeck(AREAS,DOORS),all=[...p.spine,...Object.values(p.rooms).flat()];
 for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++)assert(!overlapsJanus(all[i],all[j]),JSON.stringify([all[i],all[j]]));
 assert.equal(Object.keys(p.rooms).length,11);assert(p.spine.length>=10&&p.spine.length<75);
 for(const d of p.threshold){
  for(const u of [-.40,-.21,0,.24,.41].map(q=>q*d.w)){
   for(const v of (d.id==='ascenseur'?[-3.63,-1.23,-.27,.152]:[-2.65,-.89,-.389,.19,.87,2.52])){
    const x=d.axis==='x'?d.centre+u:d.fixed+v,z=d.axis==='x'?d.fixed+v:d.centre+u;
    assert.equal(janusRouteSurfaceAt(p,x,z),'spine',d.id+' '+u+' '+v);
   }
  }
 }
 for(const z of [-47.87,-41.37,-35.05,-29.52,-23.02,-18.54,-8.6])assert.equal(janusRouteSurfaceAt(p,88.19,z),'spine');
});
test('les auvents sont solides et leurs montants ne mordent sur aucune baie ni sur la voie',()=>{
 const obs=buildCollisions({open:DOORS.map(d=>d.id)}),newParts=janusLinkColliders();
 assert.equal(newParts.filter(b=>b.kind==='janus-link-roof').length,2);
 assert.equal(newParts.filter(b=>b.kind==='janus-link-post').length,6);
 for(const x of [85.45,86.21,88,89.79,90.55]){
  const a={x,y:1.55,z:-48},b={x,y:1.55,z:-18};
  assert(!newParts.some(o=>segmentBox(a,b,o)!==null));
 }
 for(const d of DOORS){
  const u=(n)=>d.axis==='x'?{x:d.centre,y:1.6,z:d.fixed+n}:{x:d.fixed+n,y:1.6,z:d.centre};
  assert(!obs.some(o=>String(o.kind).startsWith('janus-link')&&segmentBox(u(-1),u(1),o)!==null),d.id);
 }
 for(const roof of newParts.filter(b=>b.kind==='janus-link-roof')){
  assert(obs.some(o=>o.kind===roof.kind&&o.x===roof.x&&o.z===roof.z));
  const {x,z}=roof;assert(segmentBox({x,z,y:0},{x,z,y:15},roof)!==null);
 }
 const t=createTraversal();
 assert.equal(t.height(87,-75),6);assert.equal(t.height(87,-54),0);
});
test('dix seuils et deux rampes recevront des traitements affleurants, sans cale au milieu',()=>{
 const M=new Proxy({},{get:(_,p)=>p}),floor=[],posts=[];
 assert.deepEqual(renderJanusThresholds({doors:DOORS,FLOORS,M,piece:(...v)=>posts.push(v),floorRect:(...v)=>floor.push(v),low:false}),{thresholds:10,ramps:2,runs:8});
 assert(floor.every(([m,x1,x2,z1,z2,y])=>x1<x2&&z1<z2&&(y<.025||Math.abs(y-5)<.023||Math.abs(y-6)<.023)));
 for(const [m,x,y,z,w,h,d] of posts)for(const o of DOORS){
  const a=o.axis==='x'?Math.abs(z-o.fixed)-d/2:Math.abs(x-o.fixed)-w/2;
  const b=o.axis==='x'?Math.abs(x-o.centre)-w/2:Math.abs(z-o.centre)-d/2;
  if(a<.7)assert(b>=o.width/2-.012,o.id);
 }
});

test('la pluie s’arrête au droit des toitures et continue à tomber par les fentes',async()=>{
 const {janusRainShelterAt,JANUS_CANOPY}=await import('../dist/m08-junctions.js');
 const roofs=AREAS.filter(a=>a.roof),c=JANUS_CANOPY.floor,g=JANUS_CANOPY.gallery;
 assert.equal(janusRainShelterAt(roofs,c.x,c.z),c.y+c.height);
 assert.equal(janusRainShelterAt(roofs,g.x,-50.79),g.y+g.height);
 assert.equal(janusRainShelterAt(roofs,-68,12),14.08);
 assert.equal(janusRainShelterAt(roofs,-68,21),-Infinity);
 assert.equal(janusRainShelterAt(roofs,-24,87),-Infinity);
});
