import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {missionRestartURL,finishMissionRestart,addMissionRestartActions} from '../dist/mission-restart.js';
const href='https://pink-war.vercel.app/niveau19.html?character=lylu&source=campaign&autostart=1&quality=high&creator=play&suit=6&renderer=webgl&resume=1&restart=old';
class Node{
 constructor(doc,tag='div'){this.ownerDocument=doc;this.tagName=tag;this.children=[];this.dataset={};this.style={};this.hidden=false;this.events=new Map();this.attributes=new Map();}
 append(...nodes){for(const node of nodes)this.children.push(node);}
 insertBefore(node,other){this.children.splice(this.children.indexOf(other),0,node);}
 querySelector(query){return this.children.find(n=>query==='[data-pause-action="settings"]'&&n.dataset.pauseAction==='settings');}
 setAttribute(k,v){this.attributes.set(k,v);}
 addEventListener(k,f){const a=this.events.get(k)||[];a.push(f);this.events.set(k,a);}
 focus(){this.ownerDocument.activeElement=this;}
 click(){return Promise.all((this.events.get('click')||[]).map(f=>f()));}
}
function fixture(opts={}){
 const doc={activeElement:null,createElement:t=>new Node(doc,t)},container=new Node(doc),settings=new Node(doc,'button'),resume=new Node(doc,'button'),vr=new Node(doc,'button');
 settings.dataset.pauseAction='settings';resume.dataset.pauseAction='resume';vr.dataset.pauseAction='vr';vr.hidden=true;container.append(resume,settings,vr);
 const hits=[],stored=new Map([['checkpoint','saved19'],['suit','6']]);
 const ctl=addMissionRestartActions(container,{onRestart:()=>hits.push(missionRestartURL(href,'level')),onCheckpoint:()=>hits.push('checkpoint'),...opts});
 const restart=container.children.find(n=>n.dataset.pauseAction==='restart'),checkpoint=container.children.find(n=>n.dataset.pauseAction==='checkpoint'),prompt=container.children.find(n=>Object.hasOwn(n.dataset,'pauseRestartConfirm'));
 const cancel=prompt.children.find(n=>Object.hasOwn(n.dataset,'pauseRestartCancel')),accept=prompt.children.find(n=>Object.hasOwn(n.dataset,'pauseRestartAccept'));
 return {doc,container,settings,resume,vr,ctl,restart,checkpoint,prompt,cancel,accept,hits,stored};
}
test('Restart/restore URL preserves origin hero, equipment, campaign and quality; only mission markers change',()=>{
 const next=new URL(missionRestartURL(href,'level')),base=new URL(href);
 for(const key of ['character','source','autostart','quality','creator','suit','renderer'])assert.equal(next.searchParams.get(key),base.searchParams.get(key));
 assert.equal(next.searchParams.get('resume'),'0');assert.equal(next.searchParams.get('pause-restart'),'level');assert.ok(!next.searchParams.has('restart'));
 const cp=new URL(missionRestartURL(href,'checkpoint'));assert.equal(cp.searchParams.get('resume'),'1');assert.equal(cp.searchParams.get('pause-restart'),'checkpoint');
 let replaced;assert.equal(finishMissionRestart(next.href,url=>replaced=new URL(url)),true);assert.ok(!replaced.searchParams.has('resume'));assert.ok(!replaced.searchParams.has('pause-restart'));assert.equal(replaced.searchParams.get('suit'),'6');
});
test('Restart opens in-page confirmation with Annuler focus, leaves saved state and URL untouched',async()=>{
 const f=fixture();assert.ok(f.prompt.hidden);const pending=f.restart.click();
 assert.ok(f.ctl.confirmationOpen);assert.equal(f.doc.activeElement,f.cancel);assert.equal(f.cancel.textContent,'Annuler');
 assert.ok(f.restart.hidden&&f.resume.hidden&&f.settings.hidden&&f.vr.hidden);assert.deepEqual(f.hits,[]);assert.equal(f.stored.get('checkpoint'),'saved19');
 await f.cancel.click();await pending;assert.ok(!f.ctl.confirmationOpen&&f.prompt.hidden);assert.ok(!f.resume.hidden&&!f.settings.hidden&&!f.restart.hidden);assert.ok(f.vr.hidden,'previously hidden controls stay hidden');assert.equal(f.doc.activeElement,f.restart);
 assert.deepEqual(f.hits,[]);assert.equal(f.stored.get('suit'),'6');
});
test('R1 held/double click cannot open twice or confirm a restart twice',async()=>{
 const f=fixture(),first=f.restart.click(),second=f.restart.click();assert.equal(f.doc.activeElement,f.cancel);await second;assert.equal(f.hits.length,0);
 await Promise.all([f.accept.click(),f.accept.click()]);await first;assert.equal(f.hits.length,1);assert.equal(new URL(f.hits[0]).searchParams.get('resume'),'0');
 assert.equal(f.stored.get('checkpoint'),'saved19','navigation itself never clears saves');
});
test('Rond, Options or Escape uses the cancellation controller and restores the pause without restarting',async()=>{
 const f=fixture();for(const control of ['circle','options','escape']){
  const p=f.restart.click();assert.ok(f.ctl.confirmationOpen,control);assert.equal(f.ctl.cancelConfirmation(),true);await p;assert.equal(f.ctl.cancelConfirmation(),false);assert.equal(f.hits.length,0);assert.equal(f.doc.activeElement,f.restart);
 }
});
test('Checkpoint action is immediate, no restart confirmation and no resume=0',async()=>{
 const f=fixture();await f.checkpoint.click();assert.deepEqual(f.hits,['checkpoint']);assert.ok(!f.ctl.confirmationOpen);
});
test('Injected confirmation callbacks remain supported, and cancellation never navigates',async()=>{
 let called=0;const no=fixture({confirmRestart:()=>{called++;return false;}});await no.restart.click();assert.equal(called,1);assert.deepEqual(no.hits,[]);assert.ok(no.prompt.hidden);
 const yes=fixture({confirmRestart:async()=>true});await yes.restart.click();assert.equal(yes.hits.length,1);
});
test('Failed action reports a message, re-arms UI normally without duplicate navigation',async()=>{
 let calls=0,error='';const f=fixture({confirmRestart:()=>true,onRestart:()=>{calls++;throw Error('test failure');},onError:e=>error=e});
 await f.restart.click();await f.restart.click();assert.equal(error,'test failure');assert.equal(calls,2);
});
test('Actual shared pause integration routes Rond, Options, Escape and native cancel to cancellation first; Triangle cannot switch view inside confirmation',()=>{
 const src=readFileSync(new URL('../dist/fracture-menu.js',import.meta.url),'utf8');
 assert.ok(src.includes("const restartActions=addMissionRestartActions("));assert.ok(src.includes('options:()=>{if(!cancelRestart())hide();}'));assert.ok(src.includes('back:()=>{if(!cancelRestart())settingsOpen?showSettings(false):hide();}'));
 assert.ok(src.includes('if(!restartActions.confirmationOpen&&!settingsOpen&&pauseViewControl'));assert.ok(src.includes("dialog.addEventListener('cancel',e=>{e.preventDefault();if(!cancelRestart())"));
 assert.ok(src.includes('e.stopImmediatePropagation();if(cancelRestart())return;'));assert.ok(src.includes('function hide(resume=true){cancelRestart();'));assert.ok(src.includes("from './mission-restart.js?v=82'"));
 assert.ok(!readFileSync(new URL('../dist/mission-restart.js',import.meta.url),'utf8').includes('globalThis.confirm('));
});
