import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {AREAS,DOORS,INTERACTIONS,createTraversal} from '../dist/m08-layout.js';
import {extendPaving} from '../dist/chapter-horizon.js';
import {partitionJanusDeck,overlapsJanus} from '../dist/m08-junctions.js';
import {createJanusLabMetal,janusLabPlateLayout,planJanusLabDeck,notchJanusPaving,renderJanusLabInlays,renderJanusLabJunctionPlates,JANUS_LAB_VENTS,JANUS_LAB_LEDS} from '../dist/m08-laboratory-floor.js';

const lab=AREAS.find(a=>a.id==='centre');
test('un seul matériau à partir du seuil, avec six réservations réellement soustraites',()=>{
 const part=partitionJanusDeck(AREAS,DOORS),final=planJanusLabDeck(lab,part.spine);
 assert(final.outside.every(r=>!overlapsJanus(lab,r)));
 assert(final.metal.every(r=>JANUS_LAB_VENTS.every(v=>!overlapsJanus(v,r))));
 const area=r=>(r.x2-r.x1)*(r.z2-r.z1),sum=arr=>arr.reduce((s,r)=>s+area(r),0);
 assert(Math.abs(sum(final.bed)+sum(JANUS_LAB_VENTS)-area(lab))<1e-8);
 assert(sum(final.bed)-sum(final.metal)>35&&sum(final.bed)-sum(final.metal)<63);
 assert(final.panelCount>240&&final.panelCount<310);
 for(let i=0;i<final.metal.length;i++)for(let j=i+1;j<final.metal.length;j++)
  assert(!overlapsJanus(final.metal[i],final.metal[j]));
 const plate=janusLabPlateLayout(lab);
 assert(plate.rows.every((row,i)=>i===0||Math.abs(row.starts[1]-plate.rows[i-1].starts[1])>1));
 assert(plate.panels.every(p=>p.finish>.97&&p.finish<1.03&&p.x2-p.x1>.6));
 assert(plate.caps.every(p=>JANUS_LAB_VENTS.every(v=>!overlapsJanus(p,v))));
 assert.deepEqual(INTERACTIONS.filter(x=>x.id==='noeud').map(x=>[x.x,x.z]),[[14,-6]]);
 assert.equal(createTraversal().height(15.49,-2.06),0);
});
test('le fond bitumé ne masque plus les puits : les triangles voisins restent intacts',()=>{
 const raw=extendPaving(T,new T.MeshBasicMaterial(),{radius:340,y:-.01,low:true});
 notchJanusPaving(T,raw,lab);raw.updateMatrixWorld(true);
 const ray=new T.Raycaster();
 for(const [x,z,hit] of [[15.49,2.06,false],[37.28,7.18,false],[5.3,-4.2,false],[-7.33,20,true],[46.9,19.81,true],[18.2,34.8,true]]){
  ray.set(new T.Vector3(x,1,z),new T.Vector3(0,-1,0));assert.equal(ray.intersectObject(raw).length>0,hit,'point '+x+','+z);
 }
 raw.geometry.dispose();raw.material.dispose();
});
test('acier monochrome, caillebotis affleurants et leds non porteurs',()=>{
 for(const low of [false,true]){
  const alloy=createJanusLabMetal(T,{low}),mesh=[],flat=[];
  assert.equal(alloy.metal.color.r,alloy.metal.color.g);assert.equal(alloy.metal.color.g,alloy.metal.color.b);
  assert(alloy.metal.metalness>.70);assert.ok(alloy.metal.normalMap&&alloy.metal.roughnessMap);
  const spec=renderJanusLabInlays({M:{},alloy,piece:(...v)=>mesh.push(v),box:()=>{},floorRect:(...v)=>flat.push(v),low});
  assert.equal(spec.vents,6);assert.equal(spec.slats,low?84:120);assert.equal(spec.leds,16);
  assert(mesh.every(([m,x,y,z,w,h,d])=>y+h<.015));
  assert(flat.every(([m,x1,x2,z1,z2,y])=>y<.018));
  const plate=[];assert.equal(renderJanusLabJunctionPlates(janusLabPlateLayout(lab),{alloy,floorRect:(...a)=>plate.push(a),low}),14);
  assert(plate.every(([m,x1,x2,z1,z2,y])=>y<=.0153&&y>.005&&x2>x1&&z2>z1));
  assert(JANUS_LAB_LEDS.every(l=>JANUS_LAB_VENTS.every(v=>!overlapsJanus(v,{x1:l.x-l.len/2,x2:l.x+l.len/2,z1:l.z-l.w/2,z2:l.z+l.w/2}))));
  alloy.dispose();
 }
});
