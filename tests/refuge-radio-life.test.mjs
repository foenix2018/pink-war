import test from 'node:test';
import assert from 'node:assert/strict';
import {radioReports,radioCurrent,radioNear,RADIO_OPERATORS,RADIO_NOX_POINT,RADIO_ROOM} from '../dist/refuge-radio-life.js';
import {retroFrame,RETRO_TOTAL,RETRO_PROGRAM} from '../dist/refuge-retro-cinema.js';
import {extendRefugeLayout,REFUGE_STAFF} from '../dist/aegis-refuge-layout.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
test('reports unlock only for completed chapters, keep unknown communities silent',()=>{
 assert.deepEqual(radioReports([]).map(x=>x.id),['local']);
 assert.equal(radioReports([20]).length,2);
 assert.ok(radioReports([1,2,9]).some(x=>x.id==='serres'));
 assert.ok(!radioReports([1,2,9]).some(x=>x.id==='epars'));
 const done=[1,2,3,6,9,11,12,17,20],list=radioReports(done);
 for(let i=0;i<list.length;i++)assert.equal(radioCurrent(done,i*26).id,list[i].id);
 assert.equal(radioCurrent(done,list.length*26).id,list[0].id);
});
test('radio staff fixed collision bodies, station and NOX clear of the main path',()=>{
 const l=extendRefugeLayout({stations:[],rooms:[],doors:[],colliders:[]}),n=createHideoutNavigation(l);
 for(const p of RADIO_OPERATORS){assert.ok(REFUGE_STAFF.includes(p) || REFUGE_STAFF.some(s=>s.id===p.id));assert.ok(l.colliders.some(c=>c.id===p.id));assert.ok(n.inRoom(p,RADIO_ROOM));}
 assert.ok(n.free(RADIO_NOX_POINT.x,RADIO_NOX_POINT.z,RADIO_NOX_POINT.elevation));
 const s=l.stations.find(s=>s.id===RADIO_ROOM);assert.ok(n.free(s.x,s.z,s.y));assert.ok(radioNear(s));assert.ok(!radioNear({...s,elevation:0}));
});
test('three original films play a continuous cycle, each with title and two scenes',()=>{
 assert.equal(RETRO_TOTAL,72);assert.equal(RETRO_PROGRAM.length,3);
 for(let i=0;i<3;i++){for(const [dt,shot] of [[0,0],[4,1],[15,2],[22,3]]){const f=retroFrame(i*24+dt);assert.equal(f.index,i);assert.equal(f.shot,shot);}}
 assert.equal(retroFrame(72).title,retroFrame(0).title);
});
