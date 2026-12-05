import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ANNEXES,ANNEX_PROPS,RAMPS} from '../dist/m13-layout.js';
import {m13AnnexShelterPlan,renderM13AnnexShelters} from '../dist/m13-annex-shelters.js';

const atHeight=(p,x)=>{
 const i=p.profile.findIndex(q=>q[0]>=x),[a,b]=p.profile.slice(i-1,i+1);
 return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
};

test('eight distinct roofs engage the actual pedestal legs and leave each ramp clear',()=>{
 const plans=m13AnnexShelterPlan();
 assert.equal(plans.length,8);
 assert.equal(new Set(plans.map(p=>JSON.stringify(p.profile))).size,8);
 for(const p of plans){
  const site=ANNEXES.find(s=>s.id===p.id),cabinet=ANNEX_PROPS.find(s=>s.id===p.id+'-cab-'+p.side);
  assert.deepEqual([p.x,p.y,p.z],[cabinet.x,cabinet.y,cabinet.z]);
  const [a,b]=[p.x-2.8,p.x+2.8],[c,d]=[p.z-p.halfDepth,p.z+p.halfDepth];
  assert.ok(a>site.x1&&b<site.x2&&c>site.z1&&d<site.z2);
  assert.ok(RAMPS.every(r=>a>=r.x2||b<=r.x1||c>=r.z2||d<=r.z1));
  assert.ok(p.profile.every(([,height])=>height-p.thickness>cabinet.h+.5));
  for(const x of [-2.55,2.55])assert.ok(atHeight(p,x)>.4+4&&atHeight(p,x)-p.thickness<4.4);
 }
});

test('indexed shelter meshes reuse shared material batches and free all owned geometry',()=>{
 const root=new T.Group(),mats=Object.fromEntries(['steel','dark','ceramic','concrete'].map(k=>[k,new T.MeshStandardMaterial()]));
 const lamps=[],model=renderM13AnnexShelters(T,root,mats,(a,b,r,m)=>lamps.push({a,b,r,m}));
 assert.equal(model.stats.shelters,8);assert.equal(model.stats.batches,4);assert.ok(model.stats.triangles<480);
 assert.equal(lamps.length,16);
 for(const {a,b} of lamps)assert.ok(a[0]===b[0]&&a[2]===b[2]&&b[1]>a[1]);
 for(const {geometry:g} of root.children){
  const abs=g.attributes.normal.array;
  for(let i=0;i<abs.length;i+=3)assert.ok(Math.hypot(abs[i],abs[i+1],abs[i+2])>.99);
 }
 model.dispose();assert.equal(root.children.length,0);
});
