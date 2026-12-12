import test from 'node:test';
import assert from 'node:assert/strict';
import {spillFilmSample,detailSpillMouth} from '../dist/m19bis-basin-spill-finish.js';
import {SPILLS} from '../dist/m19bis-basin-plan.js';

test('waterfall sheet is vertically seamless with softened edges and a continuous body',()=>{
 for(let i=0;i<101;i++){
  const u=i/100,a=spillFilmSample(u,0),b=spillFilmSample(u,1);
  assert.ok(Math.abs(a.alpha-b.alpha)<1e-10);
  assert.ok(Math.abs(a.foam-b.foam)<1e-10);
  assert.equal(spillFilmSample(0,u).alpha,0);assert.equal(spillFilmSample(1,u).alpha,0);
  assert.ok(spillFilmSample(.45,u).alpha>.14);
 }
});
test('all spill brackets are outside the falling film or set back behind the lip',()=>{
 for(const [i,s] of SPILLS.entries()){
  const near=i===3,check=p=>assert.ok(Math.abs((near?p[0]-s.x:p[2]-s.z))>s.w*.5||(near?p[2]-s.z:p[0]-s.x)>1);
  detailSpillMouth(s,near,{box:(k,p)=>check(p),rod:(k,a,b)=>{check(a);check(b);}});
 }
});
