import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {M03_GUIDE_PLATES,createM03InteriorFinishes} from '../dist/m03-immersion.js';
import {extraObstacles} from '../dist/m03-layout.js';

test('M03 plates use wall faces or the handrail; the panel itself does not obstruct an entrance',()=>{
 const meta=JSON.parse(readFileSync(new URL('../dist/assets/m03/vesper-sector.json',import.meta.url)));
 const walls=[...meta.colliders,...extraObstacles().map(b=>({x1:b.x-b.hx,x2:b.x+b.hx,z1:b.z-b.hz,z2:b.z+b.hz,y1:b.y,y2:b.y+b.height}))];
 for(const p of M03_GUIDE_PLATES){
  assert.ok(p.w<=1.7&&p.h<=.45&&p.y<2);
  if(p.axis){
   const along=p.axis==='x'?'z':'x';
   assert.ok(Math.abs(p[p.axis]-p.face)<.06);
   assert.ok(walls.some(w=>(Math.abs(w[p.axis+'1']-p.face)<.001||Math.abs(w[p.axis+'2']-p.face)<.001)&&p[along]-p.w/2>=w[along+'1']&&p[along]+p.w/2<=w[along+'2']&&p.y-p.h/2>=w.y1&&p.y+p.h/2<=w.y2),p.id);
  }else{
   const stair=meta.stairs[0];assert.ok(p.id==='a3'&&Math.abs(p.x-(stair.x2+.12))<.001&&Math.abs(p.z-stair.zStart)<.10);
  }
 }
 const annex=M03_GUIDE_PLATES.find(p=>p.id==='annexe');assert.equal(annex.arrow,'→');
 const glazing=meta.physicalSolids.filter(w=>w.x1>annex.face&&w.x1<annex.x+.45&&w.y1<annex.y+annex.h/2&&w.y2>annex.y-annex.h/2);
 assert.ok(glazing.every(w=>w.z1>=annex.z+annex.w/2||w.z2<=annex.z-annex.w/2),'the plate must fit the solid pier between the window bays');

 const approach={annexe:[-7,52],nord:[-21,6],atelier:[13.5,32.2],a3:[-6,-3],gare:[91,-69],bretelle:[91,-47]};
 for(const p of M03_GUIDE_PLATES){
  const [x,z]=approach[p.id];assert.ok((x-p.x)*Math.sin(p.yaw)+(z-p.z)*Math.cos(p.yaw)>2,p.id+' faces the incoming player');
 }
 for(const [id,dest] of [['annexe',[-11,13]],['gare',[96,-86]]]){
  const p=M03_GUIDE_PLATES.find(q=>q.id===id);
  const localRight=(dest[0]-p.x)*Math.cos(p.yaw)-(dest[1]-p.z)*Math.sin(p.yaw);
  assert.ok(p.arrow==='→'?localRight>0:p.arrow==='←'&&localRight<0,id+' arrow must guide along the wall toward the destination');
 }
});
test('M03 interior dressing is batched, with no new lights or elevated player collision',()=>{
 const material=new T.MeshStandardMaterial(),maps=Object.fromEntries(['paint','galva','dark','rust','neonAmber'].map(k=>[k,material]));
 const room=new T.Group();const r=createM03InteriorFinishes(T,room,maps);let meshes=0,lights=0;
 room.traverse(o=>{if(o.isMesh){meshes++;assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));}if(o.isLight)lights++;});
 assert.equal(lights,0);assert.ok(r.pieces>110);assert.ok(meshes<=5);
 material.dispose();
});
