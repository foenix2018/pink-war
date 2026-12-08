import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {countdownText,createEventCountdown,paintEventCountdown} from '../dist/event-countdown.js';
import {createRefugeSuitService,SUIT_SERVICE_DURATION} from '../dist/refuge-suit-service.js';

test('digital time counts down to zero, never displays zero early and supports minutes',()=>{
 assert.deepEqual([62,60.0001,60,59.1,14,13,2.6,.0000000001,0,-1,NaN].map(countdownText),
  ['01:02','01:01','01:00','01:00','00:14','00:13','00:03','00:01','00:00','00:00','00:00']);
});

test('accessible timer updates the DOM only when a digit changes',()=>{
 let text='',writes=0;
 const props={};
 const el={dataset:{},setAttribute(key,value){props[key]=value;},set textContent(value){writes++;text=value;},get textContent(){return text;}};
 const doc={createElement(tag){assert.equal(tag,'span');return el;}};
 const time=createEventCountdown(doc,'Temps restant');
 assert.equal(time.hidden,true);assert.equal(props.role,'timer');
 assert.equal(props['aria-label'],'Temps restant');
 paintEventCountdown(time,2.6);paintEventCountdown(time,2.5);
 assert.equal(text,'00:03');assert.equal(writes,2);
 paintEventCountdown(time,0);assert.equal(text,'00:00');assert.equal(writes,3);
});

test('shield service countdown follows its existing clock and the recharge still commits once',()=>{
 const target={id:'ghju:2',civil:true,level:2,cell:{loaded:true,tier:2,phase:'ready'},shield:9,capacity:60};
 let commits=0;const service=createRefugeSuitService({commit:()=>{commits++;return true;}});
 assert.ok(service.connect(target));assert.ok(service.run(target));
 const values=new Set([countdownText(SUIT_SERVICE_DURATION)]);
 for(let i=0;i<20;i++){service.tick(.1,target);values.add(countdownText(SUIT_SERVICE_DURATION*(1-service.snapshot().progress)));}
 assert.equal(service.snapshot().phase,'done');
 assert.equal(commits,1);assert.deepEqual([...values],['00:02','00:01','00:00']);
});

test('only passive waits replace their meters; loading, health and training remain separate',()=>{
 const src=readFileSync(new URL('../dist/planque.js',import.meta.url),'utf8');
 const html=readFileSync(new URL('../dist/planque.html',import.meta.url),'utf8');
 assert.equal((src.match(/createEventCountdown\(document,/g)||[]).length,3);
 assert.match(src,/NANO_ASSEMBLY_DURATION\*\(1-\(state\?\.progress/);
 assert.match(src,/paintEventCountdown\(h\.timer,h\.life-h\.age\)/);
 assert.match(html,/id="loading"[^\n]*<progress/);
 assert.match(html,/id="fitness-progress"/);
 assert.match(html,/id="refuge-hp-bar"/);
});
