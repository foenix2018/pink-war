import test from 'node:test';
import assert from 'node:assert/strict';
import {buildCollisions,AREAS} from '../dist/m06-layout.js';
import {m06DepthPlan} from '../dist/m06-foundry-depth.js';
import {m06UseEastReturn,renderM06EastReturn} from '../dist/m06-east-return.js';
const M={steel:'steel',oxidised:'oxidised',graphite:'graphite',plate:'plate',dark:'dark'};
test('the east metal returns replace only the existing upper chain panels and leave breaker and crane height',()=>{
 for(const low of [true,false]){
  const east=m06DepthPlan(buildCollisions(),{low}).wallBays.filter(m06UseEastReturn);
  assert.equal(east.length,low?8:11);
  const z=AREAS.find(r=>r.id==='chaine');
  for(const p of east){
   const triangles=renderM06EastReturn(p,M,(m,o,u,v,tr)=>{
    assert.ok(m);assert.equal(tr,true);
    for(const [x,y,z0] of [o,o.map((v,i)=>v+u[i]),o.map((a,i)=>a+v[i])]){
     assert.ok(x>95.2&&x<95.81);
     assert.ok(y>7.45&&y<9.26);
     assert.ok(z0>z.z1&&z0<z.z2);
    }
   });
   assert.equal(triangles,48);assert.ok(triangles<13*12);
  }
 }
});
