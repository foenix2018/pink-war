import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createPinkWarsInput} from '../dist/level2-input.js';
import {DESKTOP_BUTTONS} from '../dist/desktop-input.js';
import {createConvergenceLift,SHAFT} from '../dist/m14-lift-pweis.js';
import {hackEligible,hackProgress,identityNear,HACK_RADIUS} from '../dist/m08-pweis.js';
const read=n=>readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');
const pad=()=>({id:'Wireless Controller',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0,touched:false}))});
const press=(p,i,on=true)=>p.buttons[i]={pressed:on,value:on?1:0,touched:on};
function rig(){const input=createPinkWarsInput(),p=pad(),keys=new Set();const tick=(dt=.1,focus=true)=>input.read(dt,keys,[p],{focused:focus});tick();return {p,tick,keys,input};}
test('Real host controller: R1 edge + held, R3 not action, Rond crouch, L1 reload',()=>{
 assert.equal(DESKTOP_BUTTONS.interact,5);const {p,tick}=rig();press(p,5);let c=tick();assert.equal(c.interact,true);assert.equal(c.interactHeld,true);c=tick();assert.equal(c.interact,false);assert.equal(c.interactHeld,true);press(p,5,false);assert.equal(tick().interactHeld,false);
 press(p,11);c=tick();assert.equal(c.interact,false);assert.equal(c.interactHeld,false);press(p,11,false);tick();
 press(p,1);c=tick();assert.equal(c.crouchToggle,true);assert.equal(c.interactHeld,false);press(p,1,false);tick();
 press(p,4);c=tick();assert.equal(c.reload,true);assert.equal(c.interactHeld,false);
});
test('Current Square short/long and Triangle repeat unchanged',()=>{
 const {p,tick}=rig();press(p,2);assert.equal(tick().melee,false);press(p,2,false);assert.equal(tick().melee,true);
 press(p,2);let n=0;for(let i=0;i<9;i++)if(tick().charge)n++;assert.equal(n,1);press(p,2,false);assert.equal(tick().melee,false);
 press(p,3);assert.equal(tick().next,true);let repeat=0;for(let i=0;i<8;i++)if(tick().next)repeat++;assert.ok(repeat>=1);press(p,3,false);tick();
});
test('Focus loss and held R1 cannot rearm from a backgrounded window',()=>{
 const {p,tick}=rig();press(p,5);assert.equal(tick().interactHeld,true);assert.ok(!tick(.1,false).interactHeld);
 assert.ok(!tick().interactHeld);press(p,5,false);tick();press(p,5);assert.equal(tick().interactHeld,true);
});
test('Visible pause menu consumes R1 until the pad is neutral, then explicit press is required',()=>{
 const {p,tick}=rig();let opened=true;
 const modal={closest:()=>null,getClientRects:()=>[{}]};
 const oldDoc=globalThis.document,oldCss=globalThis.getComputedStyle;
 globalThis.document={body:{classList:{contains:()=>false}},hidden:false,querySelector:s=>opened&&s==='dialog[open]'?modal:null,querySelectorAll:s=>opened&&s==='dialog[open]'?[modal]:[],getElementById:()=>null};
 globalThis.getComputedStyle=()=>({display:'block',visibility:'visible',opacity:'1'});
 try{press(p,5);assert.ok(!tick().interactHeld);opened=false;assert.ok(!tick().interactHeld);press(p,5,false);assert.ok(!tick().interactHeld);press(p,5);assert.equal(tick().interactHeld,true);}
 finally{if(oldDoc===undefined)delete globalThis.document;else globalThis.document=oldDoc;if(oldCss===undefined)delete globalThis.getComputedStyle;else globalThis.getComputedStyle=oldCss;}
});
const n20=read('niveau20.html');const packed=JSON.parse(n20.match(/<script[^>]+id="pw-modules"[^>]*>(.*?)<\/script>/s)[1]);
const files=JSON.parse(gunzipSync(Buffer.from(packed.__gzip__,'base64')));
const {createReleaseGate,RELEASE_SECONDS}=await import('data:text/javascript;base64,'+Buffer.from(files['m20-consent-gold.mjs']).toString('base64'));
test('True N20 V81 entry imports host input; packed finale uses intentional R1 hold, no automatic consent',()=>{
 assert.match(n20,/\['desktop-input\.js','level2-input\.js','controller-journal\.js'/);
 assert.match(n20,/imports\['pw\/'\+name\]=new URL\('\.\/'\+name,location\.href\)\.href/);
 assert.match(files['v32-campaign-entry.mjs'],/releaseHeld:!document\.hidden&&\(releasePointer!==null\|\|keys\.has\('KeyF'\)\|\|ctrl\.interactHeld\)/);
 assert.match(files['m20-brief-mission-v11.mjs'],/releaseGate\.step\(\{ready:releaseReady\(\),down:releaseHeld,dt\}\)/);
 const {p,tick}=rig(),gate=createReleaseGate();press(p,5);
 for(let i=0;i<30;i++)assert.equal(gate.step({ready:i>0,down:tick().interactHeld,dt:.1}),false);assert.equal(gate.progress,0);
 press(p,5,false);gate.step({ready:true,down:tick().interactHeld,dt:.1});
 press(p,5);for(let i=0;i<8;i++)assert.equal(gate.step({ready:true,down:tick().interactHeld,dt:.1}),false);assert.ok(gate.progress>.3);
 press(p,5,false);gate.step({ready:true,down:tick().interactHeld,dt:.1});assert.equal(gate.progress,0);
 press(p,5);for(let i=0;i<Math.round(RELEASE_SECONDS/.1)-1;i++)assert.equal(gate.step({ready:true,down:tick().interactHeld,dt:.1}),false);assert.equal(gate.step({ready:true,down:tick().interactHeld,dt:.1}),true);
});
test('N14 physically boarded cabin: actual R1 command starts lift, lands at 68m; R3 does not start',()=>{
 const {p,tick}=rig(),lift=createConvergenceLift();const player={x:SHAFT.controlX,z:SHAFT.controlZ,elevation:44,grounded:true};
 press(p,11);assert.equal(tick().interact,false);assert.equal(lift.moving,false);press(p,11,false);tick();
 press(p,5);if(tick().interact)assert.equal(lift.start(0,player),true);assert.equal(lift.moving,true);
 assert.equal(lift.tick(6,player).completed,false);assert.equal(player.elevation,56);assert.equal(lift.tick(12,player).completed,true);assert.equal(player.elevation,68);
});
test('N8 identity geometry and 3-second connection, R1 trigger only',()=>{
 const {p,tick}=rig(),robot={x:0,z:0,elevation:0,y:0,hp:30,maxHp:100};const player={x:HACK_RADIUS-0.1,z:0,elevation:0};
 assert.ok(hackEligible(robot,0));assert.ok(identityNear(player,robot));assert.equal(hackProgress(1.5),.5);assert.equal(hackProgress(3),1);
 press(p,1);assert.equal(tick().interact,false);press(p,1,false);tick();press(p,5);assert.equal(tick().interact,true);
});
for(const n of [3,4,6,7,8,9,11,14,15,16,17,18])test('Active chapter '+n+' prompt and tactile routing match R1',()=>{
 const js=read('niveau'+n+'.js'),html=read(n===7?'foret.html':'niveau'+n+'.html');
 const active=[...html.matchAll(/import\(\s*['"]\.\/niveau(\d+)\.js\?v=([^'"\s]+)['"]\s*\)/g)];
 assert.equal(active.length,1,'one active campaign module');assert.equal(Number(active[0][1]),n,'correct chapter entry');
 const revision=active[0][2],prefix={6:'queue-v87-r1-v84-',15:'pbr-v86-r1-v84-',17:'restore-v88-r1-v84-'}[n]||'r1-v84-';
 assert.ok(revision.startsWith(prefix),'required R1 and current cache-bust revision');
 assert.ok(revision.endsWith(n===7?'-feel-v80-v89':'-feel-v80'),'required gameplay revision');
 assert.match(js,/F \/ R1 · /);assert.doesNotMatch(js,/F \/ (?:R3|Rond) · /);assert.match(js,/controls\.interact/);assert.match(js,/onInteract:/);
 assert.match(js,/setContext\(/);
});
