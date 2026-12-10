import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {AREAS,BUILDINGS,LOCKED_BUILDINGS,ROUTE,buildCollisions} from '../dist/m12-layout.js';
import {refugeFacadePlates} from '../dist/m12-refuge-plates.js';
import {drawM12Buildings,planM12Buildings} from '../dist/m12-refuge-buildings.js';
import {createM12PerimeterMist,M12_RESERVOIR_HEIGHT,mistOutline} from '../dist/m12-perimeter-mist.js';

const signs=refugeFacadePlates(BUILDINGS);
const plans=planM12Buildings(LOCKED_BUILDINGS,signs);
test('all thirteen closed buildings have four architectural faces and the signs keep solid backing',()=>{
 assert.equal(plans.length,52);
 assert.ok(new Set(plans.map(p=>p.kit.bays)).size>=4);
 for(const p of plans){
  assert.ok(buildCollisions().some(o=>o.kind==='building'&&o.x===p.x&&o.z===p.z&&o.height===p.h));
  const sign=signs.find(s=>s.index===p.i+1&&(s.face==='south'?p.side===0:p.side===3));
  for(const a of p.slots){
   assert.ok(Math.abs(a.u)+a.w/2<p.span/2-.20);
   assert.ok(a.hi<=p.h-.58);
   if(sign)assert.ok(a.hi<sign.y-p.y-sign.h*.5-.12||a.lo>sign.y-p.y+sign.h*.5+.12||Math.abs(a.u-sign.along)>(a.w+sign.w)*.5+.11);
   for(const d of p.doors)assert.ok(a.lo>=d.hi+.18||Math.abs(a.u-d.u)>=(a.w+d.w)*.5+.13);
  }
 }
});
test('windows on every orientation are genuinely cut into the masonry',()=>{
 const mats=Object.fromEntries(['m12Sand','m12Cement','m12Marine','m12Plinth','m12Trim','m12WindowLit','m12Glazing','dark']
 .map(n=>[n,new T.MeshBasicMaterial({name:n})]));
 const root=new T.Group(),info=drawM12Buildings(T,root,plans,mats,{compact:true});
 assert.equal(info.buildings,13);assert.ok(info.triangles<15000);assert.ok(info.batches<=8);
 const n=[0,0,0,0];root.updateMatrixWorld(true);
 for(const p of plans.filter(p=>p.slots.length)){
  const s=p.slots[0],u=s.u+s.w*.22,y=p.y+(s.hi+s.lo)*.5;
  const x=p.x+p.nz*u+p.nx*(p.fixed+.4),z=p.z-p.nx*u+p.nz*(p.fixed+.4);
  const hits=new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(-p.nx,0,-p.nz),0,.8).intersectObjects(root.children);
  assert.ok(hits.length&&hits[0].distance>.50&&hits[0].distance<.73,JSON.stringify({p:p.i,side:p.side,hit:hits[0]?.distance}));
  assert.ok(['m12WindowLit','m12Glazing','m12Trim'].includes(hits[0].object.material.name));
  n[p.side]++;
 }
 assert.ok(n.every(c=>c>=7));
});
test('the mist bands are outside every playable deck and never fog an objective locally',()=>{
 const polygon=Array.from({length:400},(_,i)=>mistOutline(0,i/400*2*Math.PI));
 function inside(x,z){let v=false; for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){const [a,b]=polygon[i],[c,d]=polygon[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)v=!v;}return v;}
 for(const a of AREAS)for(const x of [a.x1,a.x2])for(const z of [a.z1,a.z2])assert.ok(inside(x,z),a.id);
 for(const [x,,z] of ROUTE)assert.ok(inside(x,z));
 const root=new T.Group(),s=createM12PerimeterMist(T,root,{compact:true});
 assert.equal(s.layers,3);assert.equal(root.children.length,1);assert.ok(s.triangles<=1550);
 const m=root.children[0];assert.equal(m.geometry.attributes.color.itemSize,4);
 assert.equal(m.material.depthWrite,false);assert.equal(m.material.alphaMap.image.width,128);assert.equal(m.material.forceSinglePass,true);
 assert.equal(M12_RESERVOIR_HEIGHT,-24.95);
});
