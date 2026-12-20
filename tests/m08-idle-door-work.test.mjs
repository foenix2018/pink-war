import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../dist/m08-art-nano.js',import.meta.url),'utf8');

test('service doors stop writing fixed poses; open and reset positions are unchanged',()=>{
 const code=source.slice(source.indexOf('  function updateServiceDoors(dt)'),source.indexOf('  function updateDoors(dt, p)'));
 const log=[];const mk=()=>({position:{set x(v){log.push(v);}},set visible(v){log.push(v);}});
 const door={d:{gap:2},leaves:[{leaf:mk(),sign:-1},{leaf:mk(),sign:1}],progress:0,opened:false,appliedProgress:null};
 const update=new Function('serviceDoors','JANUS_DOOR_TRAVEL',code+'return updateServiceDoors;')(new Map([['service',door]]),1);
 update(0);assert.deepEqual(log,[-.5,true,.5,true]);
 for(let i=0;i<60;i++)update(.016);assert.equal(log.length,4);
 door.opened=true;update(.5);assert.deepEqual(log.slice(-4),[-1.0150000000000001,true,1.0150000000000001,true]);
 update(.5);assert.deepEqual(log.slice(-4),[-1.53,false,1.53,false]);const end=log.length;
 for(let i=0;i<60;i++)update(.016);assert.equal(log.length,end);
 door.opened=false;update(0);assert.deepEqual(log.slice(-4),[-.5,true,.5,true]);
});
