import test from 'node:test';
import assert from 'node:assert/strict';
import {menuDirection,createMenuDirectionRepeat,spatialMenuNext,adjustMenuControl,menuPadBlocksGameplay} from '../dist/menu-pad-navigation.js';
const pad=(buttons=[],axes=[0,0,0,0])=>({buttons:Array.from({length:18},(_,i)=>({pressed:buttons.includes(i),value:buttons.includes(i)?1:0})),axes});
test('menu stick and D-pad use standard direction values, direction priority and dead zone',()=>{
 assert.equal(menuDirection(pad([12],[1,1,0,0])),'up');
 assert.equal(menuDirection(pad([15])),'right');assert.equal(menuDirection(pad([],[.52,0,0,0])),null);
 assert.equal(menuDirection(pad([],[0,-.8,0,0])),'up');assert.equal(menuDirection(pad([],[-.8,.4,0,0])),'left');
});
test('menu direction repeats only after delay, then at bounded interval; neutral rearms',()=>{
 const repeat=createMenuDirectionRepeat();assert.equal(repeat('right',0),'right');assert.equal(repeat('right',.2),null);assert.equal(repeat('right',.36),'right');assert.equal(repeat('right',.4),null);assert.equal(repeat('right',.51),'right');assert.equal(repeat(null,.52),null);assert.equal(repeat('right',.53),'right');assert.equal(repeat('up',.54),'up');
});
const rect=(x,y,w=100,h=40)=>({getBoundingClientRect:()=>({left:x,top:y,width:w,height:h})});
test('spatial menu navigation skips distant controls, holds at edge and wraps neither two-button choices nor pause grid',()=>{
 const a=rect(0,0),b=rect(130,0),c=rect(0,80),d=rect(130,80),list=[a,b,c,d];
 assert.equal(spatialMenuNext(list,null,'right'),a);assert.equal(spatialMenuNext(list,a,'right'),b);assert.equal(spatialMenuNext(list,b,'down'),d);assert.equal(spatialMenuNext(list,d,'right'),d);assert.equal(spatialMenuNext(list,d,'down'),d);assert.equal(spatialMenuNext(list,c,'up'),a);assert.equal(spatialMenuNext([a,c],a,'right'),c);assert.equal(spatialMenuNext([a,c],c,'right'),c);
});
test('select updates reachable real value and fires input/change; disabled value skipped',()=>{
 let events=[];const select={matches:q=>q==='select',options:[{}, {disabled:true}, {}],selectedIndex:0,dispatchEvent:e=>events.push(e.type)};
 assert.equal(adjustMenuControl(select,'right'),true);assert.equal(select.selectedIndex,2);assert.deepEqual(events,['input','change']);assert.equal(adjustMenuControl(select,'right'),true);assert.equal(select.selectedIndex,2);assert.equal(adjustMenuControl(select,'up'),false);
});
test('gameplay API remains pure in non-browser engine tests',()=>assert.equal(menuPadBlocksGameplay(pad([5])),false));
