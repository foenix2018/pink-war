import test from 'node:test';
import assert from 'node:assert/strict';
import {CREUSET_STAGES,CREUSET_ACTIVE_SECONDS,creusetSaveKey,createCreusetSequence,creusetHandoffPrompt,readCreusetSave,writeCreusetSave,canResumeCreusetFromStory} from '../dist/m01-creuset-state.js';
const memory=()=>{const m=new Map();return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
function run(s,route='bridge'){
 let changes=[],waves=[],before=[];
 for(let i=0;i<200&&!s.snapshot().completed;i++){
  const p=s.snapshot();before.push(p);
  if(p.readyCommand)s.command(route);
  const x=s.tick(4,{active:0,onWave:(stage,wave)=>{assert.equal(stage,p.stage);waves.push([stage,wave]);}});
  if(x)changes.push(x);
 }
 return {changes,waves,before};
}
test('eight authored playtest targets total 25 minutes, with no enforced hold after the objectives',()=>{
 assert.deepEqual(CREUSET_STAGES.map(s=>s.seconds),[60,120,300,240,120,240,360,60]);
 assert.equal(CREUSET_ACTIVE_SECONDS,1500);
 const s=createCreusetSequence(),{changes,waves}=run(s);
 assert.deepEqual(changes.map(r=>r.previous),[0,1,2,3,4,5,6,7]);
 assert.deepEqual(changes.filter(r=>r.saved).map(r=>r.previous),[0]);
 assert.deepEqual([...new Set(waves.map(([s])=>s))],[1,2,3,5,6]);
 assert.deepEqual(waves.filter(([s])=>s===6),[[6,0]]);
 assert.equal(s.snapshot().completed,true);
});
test('security route can bypass a wave, but retains every room and required action',()=>{
 const central=run(createCreusetSequence()),side=run(createCreusetSequence(),'stealth');
 assert.deepEqual(central.changes,side.changes);
 assert.equal(central.waves.length-side.waves.length,1);
 assert.ok(central.waves.some(([s,w])=>s===1&&w===1));
 assert.ok(!side.waves.some(([s,w])=>s===1&&w===1));
});
test('paused, blocked, or live enemies cannot progress the room; waves begin after its first console',()=>{
 const s=createCreusetSequence();
 assert.equal(s.reachCheckpoint(),true);
 assert.equal(s.reachCheckpoint(),false);
 s.tick(60,{inside:false});assert.equal(s.snapshot().time,0);
 assert.equal(s.command(),false);s.tick(0);assert.equal(s.command(),true);
 assert.equal(s.tick(.1).saved,false);
 assert.equal(s.snapshot().stage,1);
 s.tick(90,{onWave:()=>{throw Error('early arrival');}});
 assert.equal(s.snapshot().wave,0);assert.equal(s.command(),true);
 s.tick(120,{onWave:()=>false});assert.equal(s.snapshot().wave,0);
 s.tick(.02,{onWave:()=>true});assert.equal(s.command(),false);
 s.tick(99,{active:2,onWave:()=>{throw Error('excess arrival');}});assert.equal(s.snapshot().wave,1);
 assert.equal(s.supply(),false);assert.equal(s.snapshot().supplied,false);
});
test('foundry remains active until the actual control in sector 05',()=>{
 const {before}=run(createCreusetSequence());
 assert.ok(before.filter(s=>s.stage<=4).every(s=>s.foundryActive));
 assert.ok(before.filter(s=>s.stage>=5).every(s=>!s.foundryActive));
 const s=createCreusetSequence();for(let i=0;i<80&&s.snapshot().stage<4;i++){if(s.snapshot().readyCommand)s.command();s.tick(4);}
 assert.equal(s.snapshot().stage,4);assert.equal(s.snapshot().foundryActive,true);
 assert.equal(s.command(),true);assert.equal(s.snapshot().foundryActive,false);
});
test('only checkpoint restores Descente, isolating heroes, obsolete Creuset and level 2',()=>{
 const db=memory(),other='pink-wars-m02-checkpoint-ghju';db.setItem(other,'keep');
 db.setItem('pink-wars-creuset-cendres-v1-ghju',JSON.stringify({version:1,checkpoint:3}));
 assert.deepEqual(readCreusetSave('ghju',db),{checkpoint:false,completed:false});
 assert.ok(writeCreusetSave('ghju',{checkpoint:true,completed:false},db));
 assert.equal(createCreusetSequence(readCreusetSave('ghju',db)).snapshot().stage,0);
 assert.equal(createCreusetSequence(readCreusetSave('lylu',db)).snapshot().checkpoint,false);
 db.setItem(creusetSaveKey('lylu'),'not-valid JSON');assert.equal(readCreusetSave('lylu',db).checkpoint,false);
 assert.equal(db.getItem(other),'keep');writeCreusetSave('ghju',{checkpoint:false},db);
 assert.equal(readCreusetSave('ghju',db).checkpoint,false);
});
test('story home resumes the Creuset without intercepting explicit replays or established level 2 saves',()=>{
 const pending={save:{checkpoint:true,completed:false},mode:'campaign2',storyMode:'story',nextMode:'campaign2'};
 assert.equal(canResumeCreusetFromStory(pending),true);
 for(const change of [{requestedMode:'campaign2'},{storyMode:'replay'},{nextMode:'campaign3'},{hasLevel2Save:true},{startZone:{level:2}},{save:{checkpoint:true,completed:true}}])assert.equal(canResumeCreusetFromStory({...pending,...change}),false);
});

test('le poste coupe la coulée et le retour reste explicite avant le premier palier',()=>{
 const s=createCreusetSequence();let guard=0;
 while(s.snapshot().stage<4&&guard++<100){
  if(s.snapshot().readyCommand)assert.ok(s.command());
  s.tick(4,{active:0,onWave:()=>true});
 }
 assert.equal(s.snapshot().stage,4);
 assert.equal(s.snapshot().foundryActive,true);
 assert.equal(creusetHandoffPrompt(s.snapshot(),{inControl:true}),null);
 assert.ok(s.command());
 assert.equal(s.snapshot().foundryActive,false);
 assert.match(creusetHandoffPrompt(s.snapshot()),/Alimentation coupée/);
 assert.equal(s.tick(.016,{inside:true}).stage,5);
 assert.equal(creusetHandoffPrompt(s.snapshot(),{inControl:true,inFoundry:true,bridgeOpen:true}),'Reviens par la Fonderie');
 assert.match(creusetHandoffPrompt(s.snapshot(),{inFoundry:true}),/Attends/);
 assert.match(creusetHandoffPrompt(s.snapshot(),{inFoundry:true,bridgeOpen:true}),/Franchis/);
 assert.equal(creusetHandoffPrompt(s.snapshot(),{bridgeOpen:true}),null);
 assert.ok(s.command());
 assert.equal(creusetHandoffPrompt(s.snapshot(),{inFoundry:true,bridgeOpen:true}),null);
});

test('Cerbère waits for the reactor, and the lift stays locked until the fight ends',()=>{
 const s=createCreusetSequence();
 for(let i=0;s.snapshot().stage<6&&i<80;i++){
  if(s.snapshot().readyCommand)s.command();
  s.tick(5,{active:0,onWave:()=>true});
 }
 assert.equal(s.snapshot().stage,6);
 assert.equal(s.snapshot().readyCommand,true);
 s.tick(5,{active:0,onWave:()=>{throw Error('Cerbère woke before the reactor')}});
 assert.equal(s.snapshot().wave,0);
 assert.equal(s.command(),true);
 const waves=[];
 s.tick(.02,{active:0,onWave:(stage,wave)=>waves.push([stage,wave])});
 assert.deepEqual(waves,[[6,0]]);
 assert.equal(s.tick(9,{active:1}),null);
 assert.equal(s.snapshot().stage,6);
 assert.deepEqual(s.tick(.02,{active:0}),{previous:6,stage:7,saved:false,completed:false});
});
