import test from 'node:test';
import assert from 'node:assert/strict';
import {AREAS,DOORS,buildCollisions} from '../dist/m08-layout.js';
import {janusRoofBands} from '../dist/m08-joint-roofs.js';
import {SECURITY_HD_BANKS,SECURITY_HD_BACK,SECURITY_HD_LIGHTS,planSecurityHD,renderSecurityHD} from '../dist/m08-security-hd.js';

test('the new display wall physically mounts to the rear wall, clear of the archive door and access aisle',()=>{
 const door=DOORS.find(o=>o.id==='archives'),wall=buildCollisions().filter(o=>o.kind==='wall'&&o.z+o.hz===-39.75);
 assert.equal(door.centre,-70);
 for(const b of SECURITY_HD_BANKS){
  const lo=b.x-b.width*.5,hi=b.x+b.width*.5;
  assert.ok(hi<door.centre-door.width/2||lo>door.centre+door.width/2);
  assert.ok(wall.some(w=>lo>w.x-w.hx&&hi<w.x+w.hx&&b.top<w.height));
  assert.ok(SECURITY_HD_BACK>=-39.75&&SECURITY_HD_BACK+.38<-39);
 }
 const draws=planSecurityHD();
 assert.equal(draws.length,5);assert.deepEqual([...new Set(draws.map(d=>d.feed))].sort(),[0,1,2,3]);
 for(const [i,a] of draws.entries())assert.ok(!draws.slice(0,i).some(b=>Math.abs(a.x-b.x)<(a.w+b.w)/2&&a.y<b.y+b.h&&b.y<a.y+a.h));
});
test('screens retain the live feed materials and overhead brackets reach existing solid roof bands',()=>{
 const M=new Proxy({},{get:(_,p)=>p}),placed=[],feeds=['QUAI','ACCES','DRONES','ARCHIVES'];
 const hd=renderSecurityHD({M,piece:(...p)=>placed.push(p),quad(){},floorRect(){},feeds,areas:AREAS,low:false});
 assert.deepEqual(hd,{banks:2,displays:5,taskLights:3,ceilingPlates:12});
 assert.equal(placed.filter(([m])=>feeds.includes(m)).length,5);
 const bands=janusRoofBands(AREAS.find(a=>a.id==='securite'));
 assert.ok(SECURITY_HD_LIGHTS.every(l=>bands.some(b=>l.z-.30>b.from&&l.z+.30<b.to)));
});
