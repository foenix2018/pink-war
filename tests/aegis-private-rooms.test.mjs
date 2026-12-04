import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {parsePWM} from '../dist/blender-models.js';
import {createPrivateRoomArt,removeObsoletePrivateDetails,PRIVATE_ROOM_PATCHES} from '../dist/aegis-private-rooms.js';
import {replaceHideoutBathroom} from '../dist/hideout-bathroom-renovation.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {extendRefugeLayout} from '../dist/aegis-refuge-layout.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {diversifyHideoutScreens} from '../dist/hideout-enhancements.js';

test('five private rooms have room-batched physical details under the phone budget',()=>{
 const a=createPrivateRoomArt(T,new Map(),{low:true}),m=a.snapshot();
 assert.deepEqual(m.rooms,Object.keys(PRIVATE_ROOM_PATCHES));
 assert.ok(m.batches<=30&&m.triangles<5600);
 const limits={
  recharge:[-1.27,1.27,3.24,3.49],salon:[2.77,2.95,-3.02,-.26],archives:[.59,1.42,-8.40,-7.42],
  dortoir:[-9.36,-6.10,-5.39,-5.08],bain:[7.20,9.20,-11.22,-10.43]};
 for(const group of a.root.children){
  const [x0,x1,z0,z1]=limits[group.name.split(' / ')[1]],b=new T.Box3().setFromObject(group);
  assert.ok(b.min.x>x0&&b.max.x<x1&&b.min.z>z0&&b.max.z<z1,group.name+' '+JSON.stringify(b));
 }
 const scene=new T.Scene();scene.add(a.root);a.dispose();assert.equal(scene.children.length,0);
});

test('legacy cleanup removes only the raised book ring and obsolete footpath leads',()=>{
 const raw=gunzipSync(readFileSync(new URL('../dist/assets/hideout/planque.pwm.gz',import.meta.url)));
 const {primitives}=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
 const r=removeObsoletePrivateDetails(primitives);
 assert.deepEqual(r,{archiveHalo:960,chargingFloorLeads:112});
 assert.deepEqual(removeObsoletePrivateDetails(primitives),{archiveHalo:0,chargingFloorLeads:0});
 for(const p of primitives)p.geometry.dispose();
});
test('private rooms retain their original bounds and have two-way paths through every doorway',()=>{
 const l=JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
 replaceHideoutBathroom([],l);extendAegisLayout(l);extendRefugeLayout(l);normalizeDistrictPlan(l);
 const nav=createHideoutNavigation(l),rooms=l.rooms.filter(r=>r.access==='private');
 assert.deepEqual(new Set(rooms.map(r=>r.id)),new Set(Object.keys(PRIVATE_ROOM_PATCHES)));
 for(const [id,x,z] of [['recharge',0,9.78],['salon',.10,-2.36],['archives',1.22,-6.23],['dortoir',-7.65,-7.42],['bain',7.95,-8.60]]){
  const p={x,z,elevation:0};assert.ok(nav.inRoom(p,id)&&nav.free(x,z,0),id);
  assert.ok(nav.path(l.spawn,p)?.length>0&&nav.path(p,l.spawn)?.length>0,id);
 }
});
test('archive screens never inherit the gym or energy readout from component order',()=>{
 const g=new T.BufferGeometry(),p=[],u=[],ix=[];
 for(let i=0;i<8;i++){
  const [x,z]=i===3?[1.33,-8.04]:i===4?[-2.15,6.91]:[10+i,4+i];
  p.push(x,1,z,x+.1,1,z,x,.8,z);u.push(0,0,1,0,0,1);ix.push(i*3,i*3+1,i*3+2);
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);
 globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})};
 const m=new T.MeshStandardMaterial(),a=diversifyHideoutScreens(T,g,m),uv=g.attributes.uv;
 assert.ok(uv.getX(9)>.5&&uv.getX(9)<.75&&uv.getY(9)>.5); // journal quadrant
 assert.ok(uv.getX(12)<.25&&uv.getY(12)<.5); // GAB-1 quadrant
 a.map.dispose();g.dispose();m.dispose();
});
