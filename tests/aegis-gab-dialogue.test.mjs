import test from 'node:test';
import assert from 'node:assert/strict';
import {createGabDialogue,gabTalkTarget,queueGabMaintenance} from '../dist/aegis-gab-dialogue.js';
import {gabRequestPlan,gabHabitFrame,GAB_PLAYER_SOFA,GAB_COMPANY_SEAT} from '../dist/aegis-gab-habits.js';
const p={x:0,z:0,elevation:0,yaw:0};
test('speech only when facing the nearby robot and separated by no solid wall',()=>{
 const g={mode:'ready',visible:true,x:0,z:-1.6,sitting:0};
 assert.ok(gabTalkTarget(p,g,0));
 assert.equal(gabTalkTarget(p,g,Math.PI),null);
 assert.equal(gabTalkTarget(p,{...g,z:-2.3},0),null);
 assert.equal(gabTalkTarget({...p,elevation:-4.6},g,0),null);
 assert.equal(gabTalkTarget(p,g,0,()=>true),null);
});
test('idle speech waits for arrival, pauses in menus and does not nag',()=>{
 let called=0,canceled=0,spoken=[],arrival=null;
 const d=createGabDialogue({request:(p,cb)=>{called++;arrival=cb;return true;},notify:q=>spoken.push(q),cancel:()=>canceled++});
 const step=(seconds,o)=>{for(let i=0;i<seconds*4;i++)d.tick(.25,{eligible:true,player:p,...o});};
 step(90,{eligible:false});step(90,{busy:true});assert.equal(called,0);
 step(44);assert.equal(called,0);step(2);assert.equal(called,1);
 assert.equal(spoken.length,0);arrival();assert.equal(spoken.length,1);
 d.suspend();assert.ok(d.question());assert.match(d.respond('pause'),/batteries/);
 step(300);assert.equal(called,1);
 step(1,{active:true});step(46);assert.equal(called,2);
 step(1,{active:true});assert.equal(canceled,1);arrival();assert.equal(spoken.length,1);
});
test('departure retains separate seating; maintenance required at the actual bench',()=>{
 const nav={path:(a,b)=>[b],free:()=>true,clear:()=>true};
 const layout={stations:[{id:'workshop',x:7.7,z:5.7}]};
 const resting={x:-2.075,z:-1.51,yaw:Math.PI/2,sitting:1,rest:1};
 const co=gabRequestPlan('ensemble',resting,nav,layout).parts;
 assert.deepEqual(co.slice(0,2).map(f=>f.name),['se réveiller','se décaler']);
 const company=co.find(f=>f.name==='compagnie');
 assert.equal(gabHabitFrame(company,5).sitting,1);
 assert.ok(Math.abs(GAB_PLAYER_SOFA.z-GAB_COMPANY_SEAT.z)>.85);
 const job=gabRequestPlan('réparation',resting,nav,layout,{bench:{x:6.5,z:5.49}}).parts.at(-1);
 assert.equal(job.name,'réparation');assert.equal(job.a.x,6.5);assert.equal(job.a.z,5.49);
 assert.equal(gabRequestPlan('réparation',resting,{...nav,path:()=>null},layout),null);
});
test('maintenance is accepted at quoted cost, applied only at completion and stops if the quote is stale',()=>{
 let ticket,repair=0,report=[],pulse=0,offer={count:2,cost:22,affordable:true};
 const deps={offer:{...offer,read:()=>offer},run:h=>{ticket=h;return true;},pulse:()=>pulse++,repair:()=>{repair++;return {ok:true};},report:r=>report.push(r)};
 assert.equal(queueGabMaintenance(deps),true);assert.equal(repair,0);
 ticket.onStart();assert.equal(pulse,1);assert.equal(repair,0);
 ticket.onFinish();assert.equal(repair,1);assert.ok(report[0].ok);
 offer={...offer,cost:31};assert.equal(queueGabMaintenance(deps),true);
 ticket.onFinish();assert.equal(repair,1);assert.match(report[1].message,/Aucun nano dépensé/);
 assert.equal(queueGabMaintenance({...deps,offer:{count:0,cost:0,affordable:true}}),false);
});
