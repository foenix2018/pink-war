import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {countdownText} from '../dist/event-countdown.js';
import {missionCountdown,segmentGlyphs,createMissionCountdown} from '../dist/mission-countdown.js';

function fakeDocument(){
 const node=ownerDocument=>({ownerDocument,hidden:false,attrs:new Map(),dataset:{},children:[],
  setAttribute(k,v){this.attrs.set(k,v);},getAttribute(k){return this.attrs.get(k);},
  append(...els){this.children.push(...els);},replaceChildren(...els){this.children=els;},
  querySelector(){return this.children.find(o=>'missionCountdown' in o.dataset);},
  classList:{toggle(){}}});
 const doc={createElement(){return node(doc);}};doc.head=node(doc);doc.body=node(doc);return doc;
}
test('LCD clock uses seven segment paths and ceiling rounding, not Doto',()=>{
 assert.deepEqual([62,2.01,2,.1,0,-1].map(countdownText),['01:02','00:03','00:02','00:01','00:00','00:00']);
 assert.match(segmentGlyphs('00:01'),/<svg[^>]* aria-hidden="true"/);
 assert.doesNotMatch(segmentGlyphs('00:01'),/font|<text/i);
 assert.notEqual(segmentGlyphs('00:00'),segmentGlyphs('00:01'));
});
test('successful finish shows zero, canceled defense does not, restart resets the HUD',()=>{
 const doc=fakeDocument(),panel=createMissionCountdown(doc),active={key:'a',title:'Défendre le relais',remaining:.3};
 missionCountdown(panel,active,{now:5});
 assert.equal(panel.getAttribute('aria-label'),'Défendre le relais : 00:01');assert.equal(panel.hidden,false);
 missionCountdown(panel,null,{now:5.3,complete:key=>key==='a'});
 assert.equal(panel.getAttribute('aria-label'),'Défendre le relais : 00:00');assert.equal(panel.hidden,false);
 missionCountdown(panel,null,{now:6});assert.equal(panel.hidden,true);
 missionCountdown(panel,active,{now:7});
 missionCountdown(panel,null,{now:7.1,complete:()=>false});assert.equal(panel.hidden,true);
 missionCountdown(panel,active,{now:8});missionCountdown(panel,null,{now:0,complete:()=>true});assert.equal(panel.hidden,true);
 assert.equal(doc.head.children.length,1);
});
test('defense can be at zero while waiting for the last foe; replacement and pause are presentation only',()=>{
 const panel=createMissionCountdown(fakeDocument()),target={key:'a',title:'Défendre',remaining:0};
 missionCountdown(panel,target,{now:7});
 assert.equal(panel.children[1].dataset.remaining,'00:00');assert.equal(panel.hidden,false);
 missionCountdown(panel,{key:'escape',title:'L’eau remonte',remaining:35,danger:true},{now:7});
 assert.equal(panel.children[1].dataset.remaining,'00:35');assert.equal(panel.hidden,false);
 missionCountdown(panel,null,{now:7,reset:true});assert.equal(panel.hidden,true);
});
test('existing timed mission pages all feed remaining seconds into the shared clock, with no change in integrity bars',()=>{
 const d=new URL('../dist/',import.meta.url),read=n=>readFileSync(new URL(n,d),'utf8');
 const timed=readdirSync(d).filter(n=>n.endsWith('.html')&&read(n).includes('id="timer-track"'));
 assert.equal(timed.length,21);
 for(const page of timed){
  const script=page==='foret.html'?'niveau7.js':page==='niveau3bis.html'?'niveau3.js':page.replace('.html','.js');
  assert.match(read(script),/missionCountdown\(timer,/);
  assert.doesNotMatch(read(script),/\$\('timer-bar'\)/);
 }
 assert.match(read('m01bis-play.js'),/missionCountdown\(countdown,/);
 assert.match(read('m02bis-play.js'),/missionCountdown\(countdown,/);
 assert.match(read('niveau3.js'),/van-bar.*van\.hp/);
 assert.doesNotMatch(read('planque.js'),/missionCountdown|event-countdown/);
});
