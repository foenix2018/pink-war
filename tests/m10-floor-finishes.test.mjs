import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {parsePWM} from '../dist/blender-models.js';
import {FLOORS,ROOMS,walkSurfaces} from '../dist/m10-layout.js';
import {HELIX_FLOOR_REPORT,helixCrownPatches,helixParvisPatches,helixDeckPatches,stripHelixDeckTops,stripHelixPadRings} from '../dist/m10-floor-finishes.js';

const inRect=(p,x,z)=>x>p.x1&&x<p.x2&&z>p.z1&&z<p.z2;
test('ten zoned floor finishes; laboratories and archives replace the crown skin instead of overlapping it',()=>{
 assert.equal(HELIX_FLOOR_REPORT.length,10);
 const crown=FLOORS.find(f=>f.id==='ancrage'), patches=helixCrownPatches(crown,ROOMS);
 for(let x=crown.x1+.31;x<crown.x2;x+=.83)for(let z=crown.z1+.51;z<crown.z2;z+=.89)
  assert.equal(patches.filter(p=>inRect(p,x,z)).length,1,x+','+z);
 assert.equal(patches.find(p=>inRect(p,-20,-67)).id,'laboratoires');
 assert.equal(patches.find(p=>inRect(p,20,-67)).id,'archives');
 const parvis=FLOORS.find(f=>f.id==='parvis'),apron=helixParvisPatches(parvis);
 for(let x=parvis.x1+.41;x<parvis.x2;x+=1.02)for(let z=parvis.z1+.41;z<parvis.z2;z+=.94)
  assert.equal(apron.filter(p=>inRect(p,x,z)).length,1,x+','+z);
 assert.equal(apron.find(p=>inRect(p,7,-21)).id,'hall');
});
test('bridge and dock share the original walkable footprint without coplanar plates',()=>{
 const original=FLOORS.slice(-2),patches=helixDeckPatches(...original);
 for(let x=30.25;x<73;x+=.43)for(let z=-81.34;z< -40;z+=.39)
  assert.equal(patches.filter(p=>inRect(p,x,z)).length,Number(original.some(p=>inRect(p,x,z))));
 const b=gunzipSync(readFileSync(new URL('../dist/assets/m10/helix.pwm.gz',import.meta.url)));
 const model=parsePWM(T,b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));
 const g=model.primitives.find(p=>p.material==='paving').geometry,n=g.index.count,vertices=g.attributes.position;
 const removed=stripHelixDeckTops(T,g);
 assert.ok(removed>=4&&removed<n/3);
 assert.equal(g.index.count,n-removed*3);assert.equal(g.attributes.position,vertices);
});
test('walk surfaces distinguish tarmac, tile and steel at the actual elevation',()=>{
 const at=(x,z,h)=>walkSurfaces(x,z).find(s=>s.height===h)?.surface;
 assert.equal(at(0,78,0),'tarmac');assert.equal(at(18,46,0),'concrete');
 assert.equal(at(-20,-68,12),'concrete');assert.equal(at(20,-68,12),'metal');
 assert.equal(at(38,-54,12),'metal');assert.equal(at(60,-60,12),'metal');
 assert.ok(walkSurfaces(0,11).some(s=>s.id==='grand-escalier'&&s.surface==='metal'));
});

test('the blue and amber floor rings are removed from the exact aircraft apron, preserving rails and fixtures',()=>{
 const b=gunzipSync(readFileSync(new URL('../dist/assets/m10/helix.pwm.gz',import.meta.url)));
 const model=parsePWM(T,b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));
 for(const material of ['ice','amber','steel']){
  const g=model.primitives.find(p=>p.material===material).geometry,n=g.index.count;
  const count=stripHelixPadRings(T,g,material);
  assert.ok(count>500&&g.index.count>50,material+' '+count);
  assert.equal(g.index.count,n-3*count);
 }
});
