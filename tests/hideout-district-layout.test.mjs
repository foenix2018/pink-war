import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {parsePWM} from '../dist/blender-models.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {extendRefugeLayout} from '../dist/aegis-refuge-layout.js';
import {normalizeDistrictPlan,DISTRICT_ENTRIES,DISTRICT_PUBLIC_ROOMS,APARTMENT_WINGS,removeObsoleteDistrictFaces} from '../dist/hideout-district-layout.js';
const source=()=>JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
const setup=()=>{const l=source();extendAegisLayout(l);extendRefugeLayout(l);normalizeDistrictPlan(l);return [l,createHideoutNavigation(l)];};
test('four service rooms open from the inside; the private bedrooms and bathroom keep their boundaries',()=>{
 const [l,n]=setup();
 assert.equal(l.rooms.find(r=>r.id==='bain').access,'private');
 assert.ok(DISTRICT_PUBLIC_ROOMS.every(id=>l.rooms.find(r=>r.id===id).access==='public'));
 assert.ok(l.doors.some(d=>d.id==='bain'));
 for(const d of APARTMENT_WINGS){
  assert.ok(l.doors.some(p=>p.id===d.id&&p.x===d.x&&p.z===d.z),d.id);
  assert.equal(l.rooms.find(r=>r.id===d.id).access,'interior');
  assert.ok(n.free(d.x,d.z,0),d.id);
 }
 for(const side of [-1,1])assert.ok(!n.free(4.55*side,-2.5,0),side);
 assert.ok(!n.free(-10.9,-6.35,0));assert.ok(!n.free(10.9,-6.35,0));
});
test('service and adjoining operations stations can be reached without crossing the street',()=>{
 const [l,n]=setup();
 for(const id of ['workshop','robots','weapons','outfits','gym-access','quarter-command','quarter-clinic']){
  const s=l.stations.find(s=>s.id===id),p=n.path(l.spawn,s),back=n.path(s,l.spawn);
  assert.ok(p?.length&&back?.length,id);
  assert.ok([...p,...back].every(q=>q.z<11.45),id+' crosses the exterior');
  assert.ok(Math.hypot(s.x-p.at(-1).x,s.z-p.at(-1).z)<s.radius,id+' station proximity');
 }
 for(const id of ['bath','hub-archive','lounge','range'])assert.ok(n.path(l.spawn,l.stations.find(s=>s.id===id))?.length,id);
 for(const d of Object.values(DISTRICT_ENTRIES))assert.ok(n.free(d.x,d.z,0),d.x);
});
test('facade backing is unbroken except at the three declared doors',()=>{
 const [l,n]=setup(),supports=l.colliders.filter(b=>!b.noCollision&&!b.walkableSurface&&(b.y||0)<1.25&&(b.y||0)+b.height>1.25);
 for(let x=-26.85;x<=26.85;x+=.05){
  if(Object.values(DISTRICT_ENTRIES).some(d=>Math.abs(x-d.x)<d.width/2+.011))continue;
  const z=Math.abs(x)<=11.14?11.9:11.55;
  assert.ok(supports.some(b=>Math.abs(x-b.x)<=b.hx+.003&&Math.abs(z-b.z)<=b.hz+.003),[x,z]);
 }
 for(const x of [-23,-14.8,-11.16,-8.98,-5.85,-3.9,3.9,5.85,8.96,11.16,14.56,23.1]){
  const z=Math.abs(x)>11.3?11.77:12.10;
  assert.ok(!n.free(x,z,0),[x,z]);
 }
});
test('obsolete stencil letters and redundant wall faces are stripped from the interior portals',()=>{
 const raw=gunzipSync(readFileSync(new URL('../dist/assets/hideout/planque.pwm.gz',import.meta.url)));
 const {primitives}=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
 assert.ok(removeObsoleteDistrictFaces(T,primitives)>5200);
 const g=primitives.find(p=>p.material==='Néon blanc').geometry,p=g.attributes.position,ii=g.index;
 for(const d of APARTMENT_WINGS.filter(d=>d.x===4.55)){
  const old=j=>p.getX(j)>4.20&&p.getX(j)<4.39&&p.getY(j)>2.42&&p.getY(j)<2.66&&Math.abs(p.getZ(j)-d.z)<d.width*.52;
  for(let i=0;i<ii.count;i+=3)assert.ok(![0,1,2].every(k=>old(ii.getX(i+k))),d.id);
 }
 for(const q of primitives)q.geometry.dispose();
});
import {refugeRoom,refugeSurface,mixRefugeActivity} from '../dist/aegis-refuge-acoustics.js';
test('the outside passage has recorded wind and metallic steps without bleeding into the home',()=>{
 const street={x:0,z:15.10,elevation:0},home={x:0,z:8.9,elevation:0};
 assert.equal(refugeRoom(street),'district-street');assert.equal(refugeSurface(street),'metal');
 assert.ok(mixRefugeActivity(street).sources.some(s=>s.kind==='wind'));assert.ok(!mixRefugeActivity(home).sources.some(s=>s.kind==='wind'));
});
