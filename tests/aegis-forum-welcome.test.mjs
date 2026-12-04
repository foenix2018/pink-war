import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {FORUM_WELCOME,FORUM_DESTINATIONS,createForumWelcome} from '../dist/aegis-forum-welcome.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {REFUGE_STAFF,REFUGE_HEIGHTS,extendRefugeLayout} from '../dist/aegis-refuge-layout.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {AEGIS_LIFE} from '../dist/aegis-refuge-life.js';

test('physical reception and storage do not obstruct the forum or its four directions',()=>{
 const l=JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
 extendAegisLayout(l);extendRefugeLayout(l);normalizeDistrictPlan(l);
 const nav=createHideoutNavigation(l),station=l.stations.find(s=>s.id===FORUM_WELCOME.id),y=REFUGE_HEIGHTS[1];
 for(const a of [FORUM_WELCOME.desk,FORUM_WELCOME.locker]){
  const body=l.colliders.find(x=>x.kind==='forum-welcome'&&x.x===a.x);
  assert.deepEqual([body.z,body.y,body.hx,body.hz,body.height],[a.z,y,a.w/2,a.d/2,a.h]);
  assert.equal(nav.free(a.x,a.z,y),false);
 }
 assert.ok(nav.inRoom(station,'briefing')&&nav.free(station.x,station.z,station.y));
 assert.ok(nav.path({x:-6.6,z:29.3,elevation:y},station)?.length);
 for(const d of FORUM_DESTINATIONS){
  const spot=l.stations.find(s=>s.id===d.id);assert.ok(spot,d.id);
  assert.ok(nav.path(station,spot)?.length,d.id);
  assert.ok(nav.path(spot,station)?.length,d.id);
 }
 const staff=REFUGE_STAFF.find(s=>s.id==='forum-intake');
 assert.ok(staff.z+.32<FORUM_WELCOME.desk.z-FORUM_WELCOME.desk.d/2);
});
test('wall bulletin uses the actual refuge life phases and never rerasterises between changes',()=>{
 const d=globalThis.document;let writes=0;
 globalThis.document={createElement:()=>({getContext:()=>({fillRect(){writes++;},fillText(){},fillStyle:'',font:''})})};
 try{
  const a=createForumWelcome(T,new Map(),-4.6,{low:true});
  for(const item of Object.values(AEGIS_LIFE)){
   a.update(item);assert.equal(a.snapshot().headline,item.headline);
   const count=writes;a.update(item);assert.equal(writes,count);
  }
  assert.ok(a.snapshot().triangles<4800&&a.snapshot().draws<=12);
  assert.equal(a.snapshot().guideLinks,4);a.dispose();
 }finally{if(d===undefined)delete globalThis.document;else globalThis.document=d;}
});
