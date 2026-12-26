import test from 'node:test';
import assert from 'node:assert/strict';
import {loadM18Zones} from '../dist/m18-load-budget.js';
import {BIS_SOURCES,SOURCES,mix,mixForLayout,AUDIO_FILES} from '../dist/m18-acoustics.js';
import * as L from '../dist/m18bis-campaign-layout.js';
import {SHAFT,ANCHORS} from '../dist/m18bis-layout.js';
test('all ten zones complete in authored order with bounded actual overlap',async()=>{
 const ids=['ext','janus','archives','bunker','chambre','separation','puits','ancrages','coeur','porte'];
 let active=0,peak=0,calls=[];
 const out=await loadM18Zones(ids,async id=>{calls.push(id);active++;peak=Math.max(peak,active);await new Promise(r=>setTimeout(r,3));active--;return {id};},{limit:2});
 assert.deepEqual(out.results.map(x=>x.id),ids);assert.deepEqual(calls,ids);assert.equal(out.stats.completed,10);assert.equal(out.stats.peak,2);assert.equal(peak,2);
});
test('failed decode does not start all remaining jobs',async()=>{
 let calls=[];await assert.rejects(loadM18Zones(['a','b','c','d'],async id=>{calls.push(id);if(id==='a')throw Error('decode');await new Promise(r=>setTimeout(r,5));},{limit:2}),/decode/);
 assert.ok(calls.length<=2);
});
test('18bis rack positions match real authored cabinets; wave-b switch and 2-source cap remain',()=>{
 assert.equal(BIS_SOURCES.length,SHAFT.consoles.length+ANCHORS.racks.length+1);
 assert.deepEqual(BIS_SOURCES.filter(s=>s.room==='ancrages').map(s=>[s.x,s.z]),ANCHORS.racks.map(s=>[s.x,s.z]));
 const s=BIS_SOURCES[0],player={x:s.x,z:s.z,elevation:s.y-1.55};
 assert.equal(L.areaAt(s.x,s.z),'puits');assert.equal(mixForLayout(L,player).shelter,.91);
 assert.ok(mixForLayout(L,player,0,{done:[]}).sources.some(u=>u.kind==='server'));
 assert.equal(mixForLayout(L,player,0,{done:['wave-b']}).sources.length,0);
 const rack=BIS_SOURCES.find(s=>s.room==='ancrages');
 const p={x:rack.x,z:rack.z,elevation:rack.y-1.55};
 assert.ok(mixForLayout(L,p,0,{done:['wave-b']}).sources.length>0);
 assert.ok(mixForLayout(L,p,0,{done:['wave-b']}).sources.length<=2);
 assert.match(AUDIO_FILES.server,/server-rack-loop.mp3/);
 assert.deepEqual(mixForLayout(null,player),mix(player));assert.ok(SOURCES.every(s=>s.kind==='vent'));
});
