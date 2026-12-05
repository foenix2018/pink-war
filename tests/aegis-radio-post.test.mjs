import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createRadioPostArt} from '../dist/aegis-radio-post-art.js';
import {createRadioPost,radioPostMenu,RADIO_ID,RADIO_DESK,RADIO_STATION,radioKeyPosition} from '../dist/aegis-radio-post.js';
import {extendAegisLayout,OPERATION_PILLAR_Z} from '../dist/hideout-aegis.js';
import {extendRefugeLayout} from '../dist/aegis-refuge-layout.js';
import {installApartmentV3} from '../dist/aegis-apartment-v3.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {stationCanInteract,stationMenu} from '../dist/planque-vr-stations.js';
import {resolveControl} from '../dist/world-controls-audio.js';
import {historyForHero,nextHideoutChapter} from '../dist/hideout-state.js';

const layout=()=>JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
test('the real path from the apartment follows public access and stops at the clear east face of the western radio bench',()=>{
 for(const hero of ['ghju','lylu']){
  const l=layout();extendAegisLayout(l);extendRefugeLayout(l);normalizeDistrictPlan(l);installApartmentV3(l,{hero});
  const n=createHideoutNavigation(l),s=l.stations.find(a=>a.id===RADIO_ID),route=n.path(l.spawn,s);
  assert.deepEqual(s,RADIO_STATION);
  assert.ok(route?.length&&n.free(s.x,s.z,s.y));
  assert.ok(route.every(p=>p.elevation===0),'stays on the same floor');
  assert.ok(route.some(p=>n.inRoom(p,'district-street')),'uses the existing public entrance rather than a wall shortcut');
  const fromCommand=n.path(l.stations.find(a=>a.id==='quarter-command'),s);
  assert.ok(fromCommand.length&&fromCommand.every(p=>n.inRoom(p,'aegis-command')),'approach from inside the room stays inside');
  const end=route.at(-1);assert.ok(Math.hypot(s.x-end.x,s.z-end.z)<.30);
  assert.ok(stationCanInteract(s,end,n.inRoom));
  assert.equal(stationCanInteract(s,{...end,elevation:-4.6},n.inRoom),false);
  assert.equal(n.free(RADIO_DESK.x,RADIO_DESK.z,0),false);
  assert.ok(s.x>RADIO_DESK.x+.52+.88);
  assert.ok(OPERATION_PILLAR_Z.every(z=>Math.abs(z-RADIO_DESK.z)>RADIO_DESK.w/2+.24+.48),'desk and sightline are in the open bay between the structural pillars');
  assert.ok(l.stations.some(p=>p.id==='quarter-command'));
 }
});
test('the cyan monitor and controls fit at the wall; audio comes from the actual three selectors',()=>{
 for(const low of [true,false]){
  const art=createRadioPostArt(T,{low}),b=new T.Box3().setFromObject(art.root),stats=art.stats();
  assert.ok(b.min.x>=-26.86&&b.max.x<=-25.79&&b.min.y>=-.011&&b.max.y<1.73);
  assert.ok(b.min.z>RADIO_DESK.z-1.23&&b.max.z<RADIO_DESK.z+1.23);
  assert.ok(stats.batches<=9&&stats.triangles<(low?14000:17000));
  const a=radioKeyPosition('refuge'),d=radioKeyPosition('archive');
  assert.ok(a.z-d.z>.86);assert.ok(a.x>b.min.x&&a.x<b.max.x);
  assert.equal(resolveControl({...a,kind:'console'}).y,a.y);
  const state=createRadioPost(art.update);
  state.setFeed({next:3,entry:null});
  const led=art.root.getObjectByName('AEGIS / voyant du canal actif');
  assert.ok(led.position.x<0);state.select('archive');assert.ok(led.position.x>0);
  state.test();assert.ok(led.position.x>.85);art.dispose();
 }
});
test('the same screen and XR menu use existing campaign progress with no future spoilers or mutation',()=>{
 const profile={completed:[1,2],lastChapter:2,choice:'proof'},copy=structuredClone(profile);
 const post=createRadioPost();post.setFeed({next:nextHideoutChapter(profile),entry:historyForHero(profile).at(-1)});
 const menu=()=>radioPostMenu(post,{select:id=>post.select(id),test:()=>post.test(),observe(){}});
 const xr=stationMenu(RADIO_ID,{roomStationModel:menu});
 xr.buttons.find(b=>b.id==='radio-mission').onSelect();assert.match(post.snapshot().headline,/Dossier 03/);
 menu().buttons.find(b=>b.id==='radio-archive').onSelect();assert.match(post.snapshot().headline,/Mission 02/);
 assert.doesNotMatch(post.snapshot().text,/sacrifice|Gabrielle/);
 menu().buttons.find(b=>b.id==='radio-test').onSelect();assert.match(post.snapshot().text,/Aucun message émis/);
 menu().buttons.find(b=>b.id==='radio-archive').onSelect();assert.match(post.snapshot().headline,/Mission 02/);
 assert.deepEqual(profile,copy);
});
