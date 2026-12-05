import test from 'node:test';
import assert from 'node:assert/strict';
import {hideoutURL,isMissionRefugeArrival,recordHideoutArrival,readHideoutProfile} from '../dist/hideout-state.js';
import {REFUGE_MISSION_ARRIVAL,REFUGE_ARRIVAL,REFUGE_ROOMS,REFUGE_DOORS} from '../dist/aegis-refuge-layout.js';

test('mission return requires completion for the selected hero, not just a query parameter',()=>{
 const store=new Map(),storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
 recordHideoutArrival({characterId:'lylu',level:11,completed:true,game:{player:{hp:72,shield:18}},storage});
 const q=new URL(hideoutURL({characterId:'lylu',level:11,entrance:'mission',quality:'performance'}),'https://example.test/').searchParams;
 const profile=readHideoutProfile('lylu',storage);
 assert.equal(profile.health,72);assert.equal(profile.shield,18);
 assert.ok(isMissionRefugeArrival(q,profile));
 assert.ok(!isMissionRefugeArrival(q,readHideoutProfile('ghju',storage)));
 for(const query of ['from=11','from=11&entrance=range','from=20&entrance=mission','from=1.5&entrance=mission'])
  assert.ok(!isMissionRefugeArrival(new URLSearchParams(query),{completed:[1,11,20]}));
 assert.doesNotMatch(hideoutURL({level:20,entrance:'mission'}),/entrance/);
});

test('the entry is on the usable side of the surface door, away from the shooting range',()=>{
 const a=REFUGE_MISSION_ARRIVAL,room=REFUGE_ROOMS.find(r=>r.id==='depart');
 const door=REFUGE_DOORS.find(d=>d.id==='aegis-mission');
 assert.equal(a.elevation,room.y);assert.equal(a.x,door.x);
 assert.ok(a.z>door.z+1&&a.z<room.bounds[3]-1);
 assert.equal(a.yaw,Math.PI);assert.notEqual(a.x,REFUGE_ARRIVAL.x);
});

test('high-tier shielding is not clipped to the former 210-point limit',()=>{
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 recordHideoutArrival({level:19,completed:true,game:{player:{hp:91,shield:270}},storage});
 assert.equal(readHideoutProfile('ghju',storage).shield,270);
});
