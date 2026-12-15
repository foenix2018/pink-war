import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {AREAS,DOORS,buildCollisions,createTraversal} from '../dist/m08-layout.js';
import {JANUS_PERIMETER,JANUS_SERVICE_LIGHTS,planJanusCeilingLights,renderJanusZoneFinish,janusFloorWear} from '../dist/m08-zone-finish.js';
import {renderSecurityHD} from '../dist/m08-security-hd.js';
import {janusRoofBands} from '../dist/m08-joint-roofs.js';
import {JANUS_WORKSHOP_BYTES,planJanusWorkshop} from '../dist/m08-workshop-machines.js';
import {segmentBox} from '../dist/world-collision.js';

test('les onze zones ont traitement, éclairement local et usure propre',()=>{
 const M=new Proxy({},{get:(_,p)=>p}),f=()=>{};
 const out=renderJanusZoneFinish({AREAS,M,box:f,piece:f,floorRect:f,screenMaterial:'atlas',low:false});
 const security=renderSecurityHD({M,piece:f,quad:f,floorRect:f,areas:AREAS,low:false});
 assert.ok(security.banks>0&&security.displays>0);
 out.securite=security.banks;
 assert.deepEqual(Object.keys(out).sort(),AREAS.map(a=>a.id).sort());
 assert.deepEqual(JANUS_SERVICE_LIGHTS.map(s=>s.id).sort(),AREAS.map(a=>a.id).sort());
 for(const area of AREAS){
  const w=[.11,.30,.42,.58,.69,.78,.9].flatMap(t=>[.13,.37,.59,.78,.92].map(u=>janusFloorWear(area,area.x1+t*(area.x2-area.x1),area.z1+u*(area.z2-area.z1))));
  const span=Math.max(...w)-Math.min(...w);
  if(area.id==='centre')assert(span<.12&&span>.025,'le laboratoire reste volontairement uniforme');
  else assert(span>.15,area.id);
  assert(w.every(n=>n>.69&&n<1.17));
 }
 for(const s of planJanusCeilingLights(AREAS)){
  const a=AREAS.find(a=>a.id===s.area);
  assert(janusRoofBands(a).some(b=>s.z>b.from+.60&&s.z<b.to-.60));
  assert(s.y<a.roof);
 }
});
test('les retours extérieurs ont de vraies collisions sans traverser les sept ouvertures existantes',()=>{
 const opened=buildCollisions({open:DOORS.map(d=>d.id)}),colliders=opened.filter(o=>o.look==='janus-infill');
 assert.equal(colliders.length,JANUS_PERIMETER.length);
 for(const d of DOORS){
  const along=d.axis==='x';
  for(const u of [-.32,0,.32].map(x=>x*d.width)){
   const v=n=>along?{x:d.centre+u,y:1.62,z:d.fixed+n}:{x:d.fixed+n,y:1.62,z:d.centre+u};
   assert.equal(colliders.some(o=>segmentBox(v(-1),v(1),o)!==null),false,d.id);
  }
 }
 assert.equal(createTraversal().height(87,-75),6);
});
test('huit bras travaillent sur les convoyeurs et quatre stations restent autonomes, en deux lots Blender',()=>{
 const plan=planJanusWorkshop(buildCollisions()),sizes=[];
 assert.equal(plan.convoyeur.length,8);assert.equal(plan.mesure.length,4);
 for(const [key,poses] of Object.entries(plan)){
  const packed=readFileSync(new URL('../dist/assets/m08/models/workshop/'+key+'.glb.gz',import.meta.url));
  sizes.push(packed.length);
  const bytes=gunzipSync(packed),g=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)));
  assert.equal(bytes.length,JANUS_WORKSHOP_BYTES[key]);assert(poses.every(a=>a.y===0));
  const coords=g.meshes.flatMap(m=>m.primitives).map(p=>g.accessors[p.attributes.POSITION]);
  for(const pose of poses){
    if(key==='mesure')assert((.8*Math.abs(Math.cos(pose.yaw))+.76*Math.abs(Math.sin(pose.yaw)))*pose.footScale<.9);
  }
  for(const attr of coords){
   assert(attr.min[0]>-.91&&attr.max[0]<.91&&attr.min[1]>=0&&attr.max[1]<3.41,key);
   assert(attr.min[2]> (key==='convoyeur'?-2.56:-.90)&&attr.max[2]<.90,key);
  }
 }
 assert(sizes.reduce((a,b)=>a+b)<55*1024);
});
