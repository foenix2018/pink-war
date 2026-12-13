import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {CAB_EQUIPMENT,EXHAUST_RAIL,PVO_POSITIONS,makeStationExhaust,mountStationBreathingGear} from '../dist/m01bis-station-equipment.js';
import {STATION_ROOM_ITEMS} from '../dist/m01bis-station-rooms-plan.js';
import {HANGAR_EVAC} from '../dist/m01bis-lived-in-plan.js';
import {canOccupy,OPENING} from '../dist/m01bis-world.js';

const flags=[true,true,true,true,true,true,true,true,true,true];
const free=(x,z)=>canOccupy(x,z,.29,...flags);

test('breathing gear fits the dedicated shelf and the return point stays separated',()=>{
 const shelf=STATION_ROOM_ITEMS.find(s=>s.id==='spares'),sink=STATION_ROOM_ITEMS.find(s=>s.id==='washdown');
 assert.deepEqual([shelf.x,shelf.z,shelf.a],[CAB_EQUIPMENT.x,CAB_EQUIPMENT.z,CAB_EQUIPMENT.rotation]);
 const root=new T.Group();mountStationBreathingGear(T,root,{low:true});
 const {min,max}=new T.Box3().setFromObject(root,true);
 assert(min.y>=.74&&max.y<1.78);assert(min.x>-shelf.w/2&&max.x<shelf.w/2);assert(max.z<shelf.d/2&&min.z>-shelf.d/2);
 assert(Math.abs(sink.z-shelf.z)>11);
 for(const item of [shelf,sink]){
  for(const z of [-15,-20,-25,-30,-35])assert(Math.abs(item.z-z)>item.w*.5+.375,'clear of steel column feet');
  for(const [x,z,hx,hz] of HANGAR_EVAC)assert(Math.abs(item.x-x)>item.d*.5+hx||Math.abs(item.z-z)>item.w*.5+hz,'clear of heretofore staged loads');
 }assert(!free(sink.x,sink.z));assert(free(9.50,sink.z));
 assert(free(...OPENING[5].at));
});
test('rail and parked extraction hose are overhead; the main bay stays passable',()=>{
 const root=makeStationExhaust(T,{low:true}),limit=EXHAUST_RAIL.lowY;
 assert(limit>=3.1&&root.children.length===2);
 let high=0;
 for(const mesh of root.children){
  const pos=mesh.geometry.getAttribute('position');
  for(let i=0;i<pos.count;i++){
   const y=pos.getY(i);assert(y>=limit-.02||y<.025,'no hose or rail in the clearance zone');
   high=Math.max(high,y);
  }
 }
 assert(high>6.70&&high<7.0);
 for(let z=-36;z<=-23;z+=.4)assert(free(2.2,z));
});
test('both display stands sit on an existing desk and leave the journal approach',()=>{
 for(const [i,p] of PVO_POSITIONS.entries()){
  const x=i===0?-12.15:-7.42;
  assert(Math.abs(p.x-x)<1.02&&Math.abs(p.z+10.65)<.52&&Math.abs(p.y-.865)<.006);
 }
 assert(free(...OPENING[1].at));
});
