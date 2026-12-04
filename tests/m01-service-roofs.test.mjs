import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {Assembly} from '../dist/geo.js';
import {addM01ServiceRoofs,m01ServiceRoofPlans} from '../dist/m01-service-roofs.js';

test('workshop and lab roofs sit on distinct existing patches without entering the rooms',()=>{
 const rows=m01ServiceRoofPlans();
 assert.deepEqual(rows.map(({patch})=>patch.id),['workshop-east-roof','lab-roof']);
 assert.notDeepEqual(rows[0].profile,rows[1].profile);
 for(const {patch:p,surfaces,y} of rows){
  for(const {role,vertices:[a,b,c,...rest]} of surfaces){
   for(const [x,Y,z] of [a,b,c,...rest]){
    assert.ok(Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2&&Y>=y&&Y<=y+2.14);
   }
   const ey=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);
   if(role!=='gable')assert.ok(ey>0,'the upper roof faces the sky');
  }
 }
});

test('both roofs fit in three reused material batches with at most 75 triangles',()=>{
 const materials={roof:new T.MeshStandardMaterial(),seam:new T.MeshStandardMaterial(),gable:new T.MeshStandardMaterial()};
 const a=new Assembly(),root=new T.Group();
 try{
  const {roofs,triangles}=addM01ServiceRoofs(T,a,materials);
  a.mount(root);
  assert.equal(roofs,2);
  assert.ok(triangles>=40&&triangles<=75);
  assert.equal(root.children.length,3);
  assert.equal(root.children.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0),triangles);
 }finally{
  root.traverse(o=>o.geometry?.dispose());
  for(const m of Object.values(materials))m.dispose();
 }
});
