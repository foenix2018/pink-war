import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ENGINEERING_CELLS,createEngineeringControls,engineeringCellMenu,engineeringKeyPosition} from '../dist/aegis-engineering-controls.js';
import {createEngineeringArt} from '../dist/aegis-engineering-art.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {extendRefugeLayout} from '../dist/aegis-refuge-layout.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {installApartmentV3} from '../dist/aegis-apartment-v3.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {stationCanInteract,stationMenu} from '../dist/planque-vr-stations.js';
import {resolveControl} from '../dist/world-controls-audio.js';

test('both cells are reachable through the room without blocking the circulation aisle',()=>{
 for(const hero of ['ghju','lylu']){
  const l=JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
  extendAegisLayout(l);extendRefugeLayout(l);normalizeDistrictPlan(l);installApartmentV3(l,{hero});
  const n=createHideoutNavigation(l),entry={x:18.5,z:4.5,elevation:0};
  const existing=createHideoutNavigation({...l,colliders:l.colliders.filter(c=>c.kind!=='AEGIS / commandes de cellule')});
  for(const p of ENGINEERING_CELLS){
   assert.ok(l.stations.some(s=>s.id===p.id));
   assert.ok(n.free(p.x,p.z,0),p.id);
   const route=n.path(entry,p);assert.ok(route?.length,p.id);
   assert.ok(route.every(s=>n.inRoom(s,p.room)));
   assert.ok(stationCanInteract(p,route.at(-1),n.inRoom),p.id);
   assert.equal(stationCanInteract(p,{...route.at(-1),elevation:3.74},n.inRoom),false);
   const key=engineeringKeyPosition(p,'power');
   assert.equal(resolveControl({...key,kind:'switch'}).y,key.y);
  }
  for(let x=12.4;x<24;x+=.3)for(let z=4.4;z<7.6;z+=.2)
   assert.equal(n.free(x,z,0),existing.free(x,z,0));
 }
});
test('physical indicators from two units remain independent and use no real lights',()=>{
 for(const low of [true,false]){
  const art=createEngineeringArt(T,{low}),scene=new T.Scene();scene.add(art.root);
  const c=createEngineeringControls(art.update);
  const b=art.stats();assert.equal(b.posts,2);assert.equal(b.extraLights,0);assert.ok(b.batches<=4&&b.triangles<9000,JSON.stringify(b));
  const tags=ENGINEERING_CELLS.map(p=>art.root.getObjectByName('AEGIS / cellule '+p.n+' · pupitre'));
  assert.deepEqual(tags.map(t=>t.userData.engineeringTerminal),ENGINEERING_CELLS.map(p=>p.id));
  const [a,d]=tags.map(t=>t.children[0].material.color);
  assert.notEqual(a.getHex(),d.getHex());
  c.toggle(ENGINEERING_CELLS[0].id);
  assert.equal(a.getHex(),0x434e51);assert.equal(d.getHex(),0xecbe76);
  const benches=art.root.getObjectByName('AEGIS / témoins des établis').material.color;
  assert.equal(benches.getHex(),0x74d9f2);
  c.toggle(ENGINEERING_CELLS[1].id);assert.equal(benches.getHex(),0x253137);
  art.dispose();assert.equal(scene.children.length,0);
 }
});
test('the same VR menu obeys standby and reports checks only for the selected cell',()=>{
 const c=createEngineeringControls(),p=ENGINEERING_CELLS[0],other=ENGINEERING_CELLS[1];
 const menu=()=>engineeringCellMenu(p,c,{power:()=>c.toggle(p.id),test:()=>c.test(p.id),observe(){}});
 const xr=()=>stationMenu(p.id,{roomStationModel:menu});
 xr().buttons[1].onSelect();assert.match(menu().body[0],/circulation nominale/);assert.equal(c.status(other.id).tested,false);
 xr().buttons[0].onSelect();assert.match(menu().body[0],/en veille/);assert.equal(c.test(p.id),null);
 assert.ok(!xr().buttons.some(b=>b.id==='engineering-test'));assert.equal(c.status(other.id).active,true);
 xr().buttons[0].onSelect();assert.equal(c.status(p.id).tested,false);
});
