import test from 'node:test';
import assert from 'node:assert/strict';
import {M21_ARCHIVE_FILES,archiveFile,archiveJournal} from '../dist/m21-archive-terminal.js';
import {M21_ENEMY_BLUEPRINTS,createEnemyPlanCanvas} from '../dist/m21-blueprints.js';

test('archives catalogue: all highlighted active chassis and distinct prototype pages',()=>{
 const ids=M21_ENEMY_BLUEPRINTS.map(p=>p[0]);
 assert.equal(new Set(ids).size,ids.length);
 assert.equal(ids.length,17);
 for(const id of ['S-19','SY-05','OT-01','PO-07','SP-09','CERBÈRE-Ω','N-08','BASTION-RX','NYX-9','CONVERGENCE'])assert.ok(ids.includes(id),id);
 assert.equal(ids.includes('NOX-1'),false);
 assert.equal(M21_ARCHIVE_FILES.length,18);
 assert.ok(M21_ARCHIVE_FILES.every(p=>p.lines.every(Boolean)));
});
test('XR paging preserves the dispatch and requires an explicit copy',()=>{
 const actions=[],callbacks={change:i=>actions.push(i),copy:()=>actions.push('copied'),close:()=>actions.push('closed')};
 assert.equal(archiveFile(0).kind,'dispatch');
 assert.equal(archiveFile(-1),archiveFile(0));
 assert.equal(archiveFile(999),archiveFile(17));
 const first=archiveJournal(0,callbacks);
 first.choices[0].action();assert.deepEqual(actions,[1]);
 const plan=archiveJournal(1,callbacks);
 assert.equal(plan.title,'REC-01 · RECONNAISSANCE');
 plan.choices[0].action();plan.choices[2].action();
 assert.deepEqual(actions,[1,0,'closed']);
 first.choices[1].action();assert.equal(actions.at(-1),'copied');
 assert.ok(archiveJournal(17,callbacks).choices.length<=3);
});
test('each standalone diagram paints its own complete canvas',()=>{
 const gets=[],doc={createElement(type){
  assert.equal(type,'canvas');
  const ctx=new Proxy({}, {get(target,key){return target[key]??((...args)=>{if(key==='fillText')gets.push(args[0]);});}});
  return {getContext(){return ctx;}};
 }};
 for(const [index,[id]] of M21_ENEMY_BLUEPRINTS.entries()){
  const page=createEnemyPlanCanvas(index,doc);
  assert.equal(page.width,1024);assert.equal(page.height,512);
  assert.ok(gets.includes(id),id);
 }
 assert.equal(createEnemyPlanCanvas(-1,doc),null);
});
