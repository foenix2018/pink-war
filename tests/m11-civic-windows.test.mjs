import test from 'node:test';
import assert from 'node:assert/strict';
import {districtFacadeShell} from '../dist/m11-facades.js';
import {BUILDINGS,buildCollisions} from '../dist/m11-layout.js';
import {vesperDistrictSigns} from '../dist/m11-wayfinding.js';

for(const [i,b] of BUILDINGS.slice(0,7).entries())for(const low of [false,true]){
 test('Bâtiment '+i+' / '+(low?'compact':'standard')+' : regard derrière la vitre, jusqu’à une vraie pièce',()=>{
  const [x,z,y,w,d,h]=b,faces=[],solids=[];
  const k={box(at,size,mat){solids.push({at,size,mat});},rod(){},quad(a,b,c,d,mat){faces.push({corners:[a,b,c,d],mat});}};
  const variant=i<2?'helix':'civic';
  assert.ok(districtFacadeShell(k,b,variant,low)>4);
  const planes=faces.filter(f=>f.mat==='civicglass');
  assert.ok(planes.length>=12);
  for(const {corners} of planes)assert.ok(corners.every(([px,,pz])=>Math.min(w/2-Math.abs(px-x),d/2-Math.abs(pz-z))>.33));
  assert.ok(!faces.some(f=>['civicWarm','civicReveal'].includes(f.mat)));
  assert.ok(!solids.some(({size})=>size[1]===h&&size[0]>1&&size[2]>1),'no opaque volume occupying the room');
  assert.ok(solids.some(({mat})=>mat==='civicLamp'));
  assert.ok(solids.some(({mat})=>mat==='civicPlaster'));
  assert.ok(solids.some(({mat,at,size})=>['paint','woodShutter','steel'].includes(mat)&&at[1]>y+.6&&at[1]<y+2.2&&size[0]>.25));
 });
}
test('Façades vitrées : volumes de collision et plaque AEGIS inchangés',()=>{
 const b=BUILDINGS[2],[x,z,y,w,d,h]=b;
 const obs=buildCollisions().find(o=>o.kind==='building'&&o.x===x&&o.z===z);
 assert.ok(obs);assert.deepEqual([obs.hx*2,obs.hz*2,obs.y,obs.height],[w,d,y,h]);
 const s=vesperDistrictSigns(BUILDINGS).find(p=>p.id==='civils');
 assert.ok(Math.abs(s.at[0]-x-w/2-.052)<1e-8);
 assert.ok(Math.abs(s.yaw-Math.PI/2)<1e-8);
});
