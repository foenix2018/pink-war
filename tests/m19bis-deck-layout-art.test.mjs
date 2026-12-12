import test from 'node:test';
import assert from 'node:assert/strict';
import {staggeredDeckPanels,deckWear} from '../dist/m19bis-deck-layout-art.js';

test('running seams cover each original deck lane without crossing its footprint',()=>{
 const width=7.63,length=17.33,panels=staggeredDeckPanels(width,length);
 assert.deepEqual(panels,staggeredDeckPanels(width,length));
 assert.ok(panels.every(p=>Math.abs(p.x)+p.w/2<=width/2+1e-8&&Math.abs(p.z)+p.d/2<=length/2+1e-8));
 const lanes=new Map();
 for(const p of panels)lanes.set(p.lane,[...(lanes.get(p.lane)||[]),p]);
 for(const lane of lanes.values())assert.ok(Math.abs(lane.reduce((s,p)=>s+p.d,0)-length)<1e-8);
 assert.notEqual(lanes.get(0)[0].d,lanes.get(1)[0].d);
});
test('world-space deck wear changes continuously across seams and varies across bays',()=>{
 const a=deckWear(4,8,'wet'),b=deckWear(4.001,8,'wet'),c=deckWear(12,21,'wet');
 assert.ok(Math.max(...a.map((v,i)=>Math.abs(v-b[i])))<.002);
 assert.notDeepEqual(a,c);
 assert.notDeepEqual(a,deckWear(4,8,'warm'));
});
