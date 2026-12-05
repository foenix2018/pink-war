import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {m02ResidentialCrownPlan,m02ResidentialCrownTriangles,addM02ResidentialCrown} from '../dist/m02-residential-crowns.js';

const towers=Array.from({length:7},(_,i)=>[-1,1].flatMap(side=>{
 if((i===2&&side===-1)||(i===3&&side===1))return [];
 const index=i+(side>0?4:0),w=18+(index%3)*3,d=17,z=65-i*22;
 const x=side*Math.max(23+(index%2)*3,13.6+w/2),wallHeight=24+(index*7%28);
 return [{x,z,side,index,w,d,deck:Math.floor(wallHeight/3.2)*3.2,wallHeight}];
})).flat();

test('the twelve crowns vary by district and sit on the retained service slabs',()=>{
 const plans=towers.map(m02ResidentialCrownPlan);
 assert.equal(plans.length,12);
 assert.deepEqual(new Set(plans.map(v=>v.id)),new Set(['clipped','folded','stepped','vault']));
 plans.forEach((v,i)=>{
  const t=towers[i];
  assert.ok(v.base<t.deck+.43&&v.base>t.deck+.4);
  assert.ok(v.z0>t.z-t.d*.425&&v.z1<t.z+t.d*.425);
  assert.ok(v.ridge.every(([x,y])=>Math.abs(x-t.x)<t.w*.395&&y>=v.base));
  assert.ok(Math.max(...v.ridge.map(([x,y])=>y))>t.wallHeight);
  assert.ok(Math.abs(v.vent.x-t.x)+.53<t.w*.395);
 });
});

test('outward closed roof skins and caps keep the fixed two-mesh budget',()=>{
 let tri=0;
 const root=new T.Group(),cover=new T.MeshStandardMaterial(),ends=new T.MeshStandardMaterial();
 for(const t of towers){
  const plan=m02ResidentialCrownPlan(t),{cover:top,ends:gables}=m02ResidentialCrownTriangles(plan);
  for(const [a,b,c] of top)assert.ok((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])>0);
  for(const [a,b,c] of gables){
   const nz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);assert.ok(a[2]===plan.z0?nz<0:nz>0);
  }
  const r=addM02ResidentialCrown(T,root,plan,{cover,ends,low:true});
  assert.equal(r.batches,2);tri+=r.triangles;
 }
 assert.equal(root.children.length,24);
 assert.ok(tri<275);
 for(const m of root.children){assert.equal(m.castShadow,false);m.geometry.dispose();}
 cover.dispose();ends.dispose();
});
