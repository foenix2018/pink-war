import test from 'node:test';
import assert from 'node:assert/strict';
import {m07TrailContourDelta,terrainHeight,PATH,PATH_EAST,RIVER,CENTRE,COURT,AQUEDUCTS} from '../dist/foret.js';
import {m07ExitLane,M07_EXIT_STATIONS} from '../dist/m07-exit-connection.js';
import {createTraversal} from '../dist/m07-layout.js';

test('forest paths, the exit paving, water and historic abutments keep their exact previous grades',()=>{
 for(const route of [PATH,PATH_EAST,...AQUEDUCTS.map(a=>[[a.x0,a.z0],[a.x1,a.z1]])]){
  for(let i=1;i<route.length;i++){
   const [x0,z0]=route[i-1],[x1,z1]=route[i],dx=x1-x0,dz=z1-z0,d=Math.hypot(dx,dz)||1;
   for(let j=0;j<=14;j++)for(const w of [-2.4,-1.2,0,1.2,2.4]){
    if(route.length===2&&w!==0)continue;
    assert.equal(m07TrailContourDelta(x0+dx*j/14-dz/d*w,z0+dz*j/14+dx/d*w),0);
   }
  }
 }
 for(let z=M07_EXIT_STATIONS[0][0];z<M07_EXIT_STATIONS.at(-1)[0];z+=.22){
  const k=m07ExitLane(z);
  for(const s of [-1,-.8,0,.8,1])assert.equal(m07TrailContourDelta(k.x+s*k.half,z),0);
 }
 for(let i=0;i<RIVER.length;i+=7)for(const e of [-9,-6,-2,0,2,6,9]){
  const p=RIVER[i];assert.equal(m07TrailContourDelta(p.x+e,p.z),0);
 }
 for(const rect of [CENTRE,COURT])for(let x=rect.x1;x<rect.x2;x+=4)for(let z=rect.z1;z<rect.z2;z+=4)assert.equal(m07TrailContourDelta(x,z),0);
});
test('gentle off-path relief is real terrain, not added meshes or obstacles',()=>{
 const samples=[[-85.5,47.5],[-78.5,32.5],[39.5,-54.5],[85,36]];
 const t=createTraversal();
 for(const [x,z] of samples){
  const delta=m07TrailContourDelta(x,z);
  assert.ok(delta>.21&&delta<=.46);
  assert.equal(terrainHeight(x,z),t.height(x,z));
 }
 let max=0,min=0,count=0;
 for(let x=-97;x<98;x+=.9)for(let z=-62;z<79;z+=1.2){
  const h=m07TrailContourDelta(x,z);
  if(h)count++;
  max=Math.max(max,h);min=Math.min(min,h);
  assert.ok(Math.hypot(m07TrailContourDelta(x+.1,z)-h,m07TrailContourDelta(x,z+.1)-h)<.040);
 }
 assert.ok(count>550&&count<5200&&max>.35&&max<=.46&&min<-.06&&min>=-.24);
});
