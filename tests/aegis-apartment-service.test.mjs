import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {domesticLine} from '../dist/aegis-domestic-lines.js';
import {createApartmentDetail,GHJU_BEDROOM_MOUNTS} from '../dist/aegis-apartment-detail.js';
import {createHideoutBathroom,HIDEOUT_BATHROOM_COLLIDERS as fixtures} from '../dist/hideout-bathroom-renovation.js';

test('a swept flexible is finite, smoothly closed around each ring and cheaper in compact mode',()=>{
 const path=[[0,1.15,.06],[.06,.77,.09],[.24,.60,.17],[.36,.63,.17],[.44,1,.13],[.45,1.68,.09]];
 let earlier;
 for(const low of [true,false]){
  const g=domesticLine(T,path,.019,{low,bellows:.036}),p=g.attributes.position;const s=low?6:10;const rows=p.count/(s+1);
  assert.ok(Number.isInteger(rows)&&rows>16);
  for(let i=0;i<rows;i++){
   const a=new T.Vector3().fromBufferAttribute(p,i*(s+1)),b=new T.Vector3().fromBufferAttribute(p,i*(s+1)+s);
   assert.ok(a.distanceTo(b)<1e-6);
  }
  assert.ok(g.attributes.normal.array.every(Number.isFinite));
  assert.ok(g.index.array.every(i=>i<p.count));assert.equal(g.index.count,(rows-1)*s*6);
  if(low)earlier=g.index.count;else assert.ok(earlier<g.index.count*.60);
  g.dispose();
 }
});

test('salon and bedroom appliances are batched and their terminated leads stay in the apartment',()=>{
 const material=new Map();
 for(const k of ['Métal brossé','Acier patiné','Cadres anthracite','Cuir et joints','Tissu rose','Tissu bleu','Tissu neutre','Papier ivoire','Néon rose','Néon bleu','Néon blanc'])material.set(k,new T.MeshStandardMaterial());
 const a=createApartmentDetail(T,material,{low:true,apartmentV3:true}),m=a.snapshot();
 assert.equal(m.fixtures,6);assert.equal(m.domesticMachines,2);assert.equal(m.leadCount,9);
 assert.ok(m.batches<=28&&m.cableTriangles<2180);
 const b=new T.Box3().setFromObject(a.root);
 assert.ok(b.min.x>-10.74&&b.max.x<4.55&&b.min.y>.65&&b.max.y<2.6&&b.min.z>-11.4&&b.max.z<0);
 const controller=a.root.children.find(x=>x.isPointLight);
 const {center,face}=GHJU_BEDROOM_MOUNTS;
 a.update({x:center,z:face+.31,elevation:0});
 assert.equal(controller.intensity,0,'GHJU reading lamp stays off');
 a.update({x:-6.38,z:-.6,elevation:0});
 assert.equal(controller.intensity,0,'LYLU reading lamp stays off');
 a.update({x:-9.75,z:-9.47,elevation:0});
 assert.ok(controller.intensity>0,'GHJU bathroom lighting remains available');
 a.update({x:-9.75,z:-1.55,elevation:0});
 assert.ok(controller.intensity>0,'LYLU bathroom lighting remains available');
 assert.ok(controller.position.z>-3,'lights at the LYLU basin, not through the bedroom wall');
 a.update({x:center,z:face+.31,elevation:-4.6});
 assert.equal(controller.intensity,0);
 a.dispose();material.forEach(m=>m.dispose());
});

test('water service is visible but both fixtures retain their original occupied footprint',()=>{
 const a=createHideoutBathroom(T,new Map(),{low:true}),m=a.snapshot();
 assert.ok(m.serviceBay);
 assert.equal(m.hoseRuns,4);
 assert.equal(m.filterCartridges,2);
 assert.ok(m.triangles<11500&&a.root.children.length<=15);
 const vanity=fixtures.find(x=>x.id==='bath-vanity');
 const inside=(x,z)=>Math.abs(x-vanity.x)<vanity.hx&&Math.abs(z-vanity.z)<vanity.hz;
 assert.ok(inside(8.15,-10.64)&&inside(7.625,-10.655));
 assert.equal(fixtures.length,6);
 a.dispose();
});
