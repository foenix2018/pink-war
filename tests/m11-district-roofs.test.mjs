import test from 'node:test';
import assert from 'node:assert/strict';
import {BUILDINGS,M11_STAIR_ANNEX,ROUTE,createTraversal} from '../dist/m11-layout.js';
import {districtRoofSection,attachDistrictRoof} from '../dist/m11-district-roofs.js';
test('the eleven roof profiles remain over their own walls; the stair annex keeps its low edge',()=>{
 const silhouettes=new Set();
 for(const [i,s] of BUILDINGS.entries()){
  const family=i<2?'helix':i<7?'civic':'ordre',r=districtRoofSection(s,family);
  assert.equal(r.profile[0][0],s[0]-s[3]/2);assert.equal(r.profile.at(-1)[0],s[0]+s[3]/2);
  assert.ok(r.profile.every(p=>p[1]>=r.base));
  silhouettes.add(r.profile.map(p=>(p[1]-r.base).toFixed(2)).join('|'));
  if(s===M11_STAIR_ANNEX)assert.ok(r.spare&&r.profile.every(p=>p[1]<r.base+.25));
 }
 assert.ok(silhouettes.size>=6);
 assert.ok(ROUTE.every(([x,z])=>Number.isFinite(createTraversal().height(x,z))));
});
test('a roof has a bounded batch budget and no piece below the top of the original wall',()=>{
 const [s]=BUILDINGS,p=districtRoofSection(s,'helix'),faces=[],rails=[];
 const n=attachDistrictRoof({quad:(...v)=>faces.push(v),rod:(...v)=>rails.push(v),box:(...v)=>rails.push(v)},s,'helix',{low:true});
 assert.ok(n>=4&&n<=6);assert.ok(faces.length<50&&rails.length<30);
 assert.ok(faces.every(q=>q.slice(0,4).every(v=>v[1]>=p.base)));
});
