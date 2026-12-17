import test from 'node:test';
import assert from 'node:assert/strict';
import {layHydraulicCell,makeFixtureSelector} from '../dist/m05-cellule-hydraulique.js';
import {CERBERE_ARENA as C} from '../dist/m05-cerbere-arena.js';
import {ROOMS} from '../dist/ligne9-layout.js';

test('Hydraulic room floor is sectional without geometry intruding into the combat routes',()=>{
 const r=ROOMS.find(r=>r.id===C.room),M=new Proxy({},{get:(_,key)=>key});
 for(const low of [false,true]){
  const pieces=[],floors=[];
  assert.equal(new Set(layHydraulicCell(r,M,{floorRect:(...a)=>floors.push(a),piece:(...a)=>pieces.push(a)},C.cover,low)).size,10);
  assert.ok(floors.length>=50);
  assert.ok(floors.every(([,x1,x2,z1,z2,y])=>x1>=r.x1&&x2<=r.x2&&z1>=r.z1&&z2<=r.z2&&y<=.022));
  for(const [,x,y,z,w,h,d] of pieces){
   if(y+h<=.041||z<=r.z1+.5||z>=r.z2-.5)continue;
   assert.ok(C.cover.some(c=>Math.abs(x-c.x)+w/2<=c.hx+1e-8&&Math.abs(z-c.z)+d/2<=c.hz+1e-8&&y+h<=c.height+1e-8),'covers remain inside existing collision boxes');
  }
 }
});

test('Allocation-free top lights match the old exact ranking and retain ties',()=>{
 const fixtures=Array.from({length:140},(_,i)=>({id:i,x:Math.sin(i)*97,y:i%8,z:Math.cos(i+.3)*90,level:i%13?.78:0,room:i%4,intensity:8+i%42}));
 const dup={...fixtures[2],id:999};fixtures.splice(3,0,dup);
 for(const limit of [4,7]){
  const select=makeFixtureSelector(limit);
  for(let i=0;i<80;i++){
   const eye={x:Math.cos(i)*102,y:1.6+i%9,z:Math.sin(i*.27)*92},room=i%4;
   const expected=fixtures.filter(f=>f.level>.02).map(f=>({f,d:Math.hypot(f.x-eye.x,f.y-eye.y,f.z-eye.z)*(f.room===room?1:1.8)/Math.sqrt(f.intensity/9)})).filter(s=>s.d<40).sort((a,b)=>a.d-b.d).slice(0,limit).map(s=>s.f.id);
   assert.deepEqual(select(fixtures,eye,room,{considered:0}).map(f=>f.id),expected);
  }
  assert.deepEqual(select([fixtures[2],dup],fixtures[2],fixtures[2].room,{considered:0}).map(f=>f.id),[2,999]);
 }
});
