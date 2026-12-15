import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {FLOORS,INTERACTIONS,createTraversal} from '../dist/m08-layout.js';
import {RELAY_CABINETS} from '../dist/m08-relay-approach.js';
import {RELAY_HD_DECK,RELAY_HD_LIGHTS,planRelayHDCables,relayDucts,renderRelayHD} from '../dist/m08-relay-hd.js';
import {planJanusSpecular} from '../dist/m08-reference-finish.js';

test('cable transitions are confined to the equipment and covers stay on the roof',()=>{
 const f=FLOORS.find(a=>a.id==='toit'),surface=createTraversal();
 for(const r of relayDucts()){
  assert.ok(r.x1>=f.x1&&r.x2<=f.x2&&r.z1>=f.z1&&r.z2<f.z2);
  assert.equal(surface.height((r.x1+r.x2)/2,(r.z1+r.z2)/2),6);
  assert.ok(INTERACTIONS.filter(i=>i.y===6).every(i=>i.x<r.x1-.6||i.x>r.x2+.6||i.z<r.z1-.6||i.z>r.z2+.6));
 }
 for(const run of planRelayHDCables())for(const [x,y,z] of run.points){
  assert.ok(y>=6.018&&y<=6.33&&z<f.z2-.5);
  assert.ok(run.kind==='dish'?Math.abs(x-90)<2.2&&Math.abs(z+88)<2.2:RELAY_CABINETS.some(c=>Math.abs(x-c.x)<.80&&Math.abs(z-c.z)<c.d/2));
 }
});
test('reflected light belongs to the rooftop deck, not the yard below it',()=>{
 assert.deepEqual(planJanusSpecular('antenne',{x:89,z:-82,y:3},true),[]);
 const p=planJanusSpecular('antenne',{x:88,z:-83,y:7.7},true);
 assert.equal(p.length,RELAY_HD_LIGHTS.length);
 assert.ok(p.every(v=>v.y===RELAY_HD_DECK.y&&v.x>80&&v.x<97&&v.z>-97&&v.z<-74));
 const obj=[],M=new Proxy({relayHDSeal:new T.MeshStandardMaterial()},{get:(m,p)=>m[p]??p});
 const r=renderRelayHD({T,M,add:o=>obj.push(o),piece(){},quad(){},floorRect(){},low:true});
 assert.deepEqual([r.ducts,r.cables,r.cableBatches,r.lamps],[3,6,1,2]);
 assert.ok(r.triangles<800&&obj.length===1);
 obj.forEach(o=>o.geometry.dispose());
});
