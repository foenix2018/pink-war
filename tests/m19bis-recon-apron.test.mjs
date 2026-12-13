import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {RECON_APRON,makeReconApron,makeReconJoints,reconJointPlan} from '../dist/m19bis-recon-apron.js';
import {ROUTES,COLLISIONS,END,height,isNearEnd,createTraversal} from '../dist/m19bis-layout.js';
import {RECON_SAS} from '../dist/m19bis-recon-sas-plan.js';

test('apron follows the existing triangle heightfield, with no new edge step',()=>{
 for(const low of [true,false]){
  const g=makeReconApron(T,height,{low}),p=g.attributes.position,c=g.attributes.color,n=g.attributes.normal;
  assert.equal(c.itemSize,4);
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i);
   assert.ok(Math.abs(p.getY(i)-height(x,z)-.038)<.002);
   assert.ok(n.getY(i)>.72);
   if(z===RECON_APRON.from||z===RECON_APRON.to)assert.equal(c.getW(i),0);
  }
  assert.ok(g.index.count/3 <= 2640);
  assert.ok(c.getW(Math.floor(p.count/2))>.95);
  g.dispose();
 }
});

test('each grill follows the terrain at walking height and faces up',()=>{
 assert.equal(reconJointPlan().filter(x=>x.kind==='drain').length,4);
 for(const which of ['base','steel']){
  const g=makeReconJoints(T,height,which),p=g.attributes.position,n=g.attributes.normal;
  assert.ok(p.count>0);
  for(let i=0;i<p.count;i++){
   assert.ok(Math.abs(p.getY(i)-height(p.getX(i),p.getZ(i))-(which==='base'?.051:.060))<.002);
   assert.ok(n.getY(i)>.70);
  }
  g.dispose();
 }
});

test('two original routes converge on the same live reconnaissance checkpoint and gate',()=>{
 for(const r of ROUTES){
  const [x,z]=r.points.at(-1);
  assert.ok(isNearEnd({x,z}));assert.equal(x,END.x);assert.equal(z,END.z);
 }
 const t=createTraversal();
 for(let z=RECON_SAS.z+4;z>=RECON_SAS.z-5;z-=.25){
  const x=RECON_SAS.x,y=t.height(x,z);
  assert.ok(!COLLISIONS.some(c=>Math.abs(x-c.x)<c.hx+.28&&Math.abs(z-c.z)<c.hz+.28&&c.y<y+1.6&&c.y+c.height>y+.13));
 }
 assert.equal(COLLISIONS.filter(c=>c.id?.startsWith('recon-')).length,3);
});
