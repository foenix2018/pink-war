import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {CLINIC_POSTS,clinicKeyPosition,createClinicControls,clinicPostMenu} from '../dist/aegis-clinic-posts.js';
import {createClinicPostArt} from '../dist/aegis-clinic-post-art.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {extendRefugeLayout} from '../dist/aegis-refuge-layout.js';
import {installApartmentV3} from '../dist/aegis-apartment-v3.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {stationCanInteract,stationMenu} from '../dist/planque-vr-stations.js';
import {resolveControl} from '../dist/world-controls-audio.js';

const layout=()=>JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
test('three independent controls clamp to existing beds, leaving the full operating aisle clear',()=>{
 for(const hero of ['ghju','lylu']){
  const l=layout();extendAegisLayout(l);extendRefugeLayout(l);normalizeDistrictPlan(l);installApartmentV3(l,{hero});
  const n=createHideoutNavigation(l),clinic=l.stations.find(a=>a.id==='quarter-clinic');
  assert.equal(l.colliders.filter(c=>c.kind==='AEGIS / panneau de soins').length,3);
  assert.deepEqual(l.stations.filter(s=>s.id.startsWith('clinic-post-')).map(s=>s.id),CLINIC_POSTS.map(p=>p.id));
  for(const p of CLINIC_POSTS){
   const route=n.path(clinic,p),end=route?.at(-1);
   assert.ok(route?.length&&route.every(p=>n.inRoom(p,'aegis-medical')));
   assert.ok(stationCanInteract(p,end,n.inRoom),p.id);
   assert.equal(stationCanInteract(p,{...end,elevation:-4.6},n.inRoom),false);
   assert.ok(n.free(p.x,p.z,p.y),p.id);
   assert.ok(p.mount.z+.14<=p.bed.z+p.bed.d/2+.001);
   const lhs=clinicKeyPosition(p,'lamp'),rhs=clinicKeyPosition(p,'read');
   assert.ok(rhs.x-lhs.x>=.31);assert.equal(resolveControl({...lhs,kind:'switch'}).y,lhs.y);
  }
  const noPanels=createHideoutNavigation({...l,colliders:l.colliders.filter(c=>c.kind!=='AEGIS / panneau de soins')});
  for(let x=12.4;x<25.5;x+=.32){
   assert.equal(n.free(x,-5.7,0),noPanels.free(x,-5.7,0),'unchanged aisle at x='+x);
   if(x<24.5)assert.ok(n.free(x,-5.7,0),'walkable aisle between the wall and the existing cabinets');
  }
 }
});
test('meshes are batched and the light and indicator update only on the chosen bed',()=>{
 for(const low of [true,false]){
  const art=createClinicPostArt(T,{low}),scene=new T.Scene();scene.add(art.root);
  const c=createClinicControls(art.update),b=art.stats();
  assert.equal(b.posts,3);assert.equal(b.extraLights,0);assert.ok(b.staticBatches<=4&&b.triangles<(low?9500:14000));
  assert.equal(art.root.getObjectByName('AEGIS / panneau 02').userData.clinicTerminal,'clinic-post-02');
  const halo=n=>art.root.getObjectByName('AEGIS / halo du lit '+n);
  assert.ok(halo('02').visible);
  c.toggle('clinic-post-02');assert.equal(halo('02').visible,false);
  assert.ok(halo('01').visible&&halo('03').visible);
  c.toggle('clinic-post-02');assert.ok(halo('02').visible);
  art.dispose();assert.equal(scene.children.length,0);
 }
});
test('the screen and XR use the same commands; reading stats cannot heal or modify the hero',()=>{
 const c=createClinicControls(),player={hp:69.3,shield:18.4},before={...player},p=CLINIC_POSTS[1];
 const menu=()=>clinicPostMenu(p,c,{lamp:()=>c.toggle(p.id),read:()=>c.read(p.id,player,'lylu'),observe(){}});
 const xr=stationMenu(p.id,{roomStationModel:menu});
 xr.buttons[0].onSelect();assert.equal(c.status(p.id).lamp,false);assert.equal(c.status(CLINIC_POSTS[0].id).lamp,true);
 xr.buttons[1].onSelect();assert.match(menu().body[0],/LYLU · Santé 70 \/ 100 · Bouclier 19/);
 assert.equal(c.status(CLINIC_POSTS[0].id).reading,null);
 assert.deepEqual(player,before);
 const data=c.status(p.id);data.reading.health=99;
 assert.equal(c.status(p.id).reading.health,70);
});
