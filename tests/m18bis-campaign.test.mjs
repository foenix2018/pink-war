import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m18bis-campaign-layout.js';
import * as Original from '../dist/m18-layout.js';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {createM18Mission} from '../dist/m18-mission.js';
import {automaticStage} from '../dist/campaign-zone-progression.js';
import {usesStation} from '../dist/m16-objectives.js';

const makeGame=(characterId='ghju')=>new ArenaGame(L.buildCollisions(),()=>.4,L.createTraversal(),characterId);
const box=new Map();
const storage={getItem:k=>box.get(k)??null,setItem:(k,v)=>box.set(k,v),removeItem:k=>box.delete(k)};
function makeMission(game,characterId,extra={}){
 return createM18Mission({game,characterId,layout:L,syncRound:L.syncRound,checkpointNamespace:L.CHECKPOINT_NAMESPACE,storage,...extra});
}
const at=(g,p)=>Object.assign(g.player,{x:p.x,z:p.z,elevation:p.y,grounded:true,verticalSpeed:0});

test('the 21 original objectives keep their IDs and the 18 bis has a physical route to every objective',()=>{
 const g=makeGame();
 assert.deepEqual(L.INTERACTIONS.map(v=>v.id),Original.INTERACTIONS.map(v=>v.id));
 for(const [i,t] of L.INTERACTIONS.entries()){
  const open=t.id==='extract';g.traversal.setCoreOpen(open);
  g.replaceObstacles(L.buildCollisions({done:open?new Set(['s8-0']):new Set()}));
  const start=L.STAGES[i].checkpoint,path=L.findCampaignRoute(start,t.face);
  assert.ok(path.length>=2,t.id);
  const p={...g.player,x:start.x,z:start.z,elevation:start.y};
  for(const end of path.slice(1)){
   const dx=end.x-p.x,dz=end.z-p.z,n=Math.ceil(Math.hypot(dx,dz)/.08);
   for(let j=0;j<n;j++){moveInArena(p,dx/n,dz/n,.55,g.obstacles);p.elevation=L.groundSample(p.x,p.z);}
  }
  assert.ok(Math.hypot(p.x-t.face.x,p.z-t.face.z)<.15,t.id);
  if(!automaticStage(18,t.id))assert.ok(usesStation(p,t),t.id);
 }
});
test('both characters can resolve all original scripted stages in simulation, with private checkpoints',()=>{
 box.clear();
 for(const characterId of ['ghju','lylu']){
  const g=makeGame(characterId),said=[],done=[];
  const mission=makeMission(g,characterId,{hooks:{say:id=>said.push(id),finish:()=>done.push('fin'),setObstacles:(_,{done})=>g.traversal.setCoreOpen(done.has('s8-0'))}});
  mission.start();
  for(let i=0;i<L.INTERACTIONS.length;i++){
   const t=L.INTERACTIONS[i];assert.equal(mission.stageId,t.id);
   at(g,t.face);
   mission.update();
   g.enemies=[];mission.update();
   if(mission.stage===i&&!automaticStage(18,t.id)&&!mission.hold)assert.ok(mission.interact(),t.id);
   if(mission.stage===i&&mission.hold){
    if(t.id==='s5-1')assert.equal(mission.hold.total,22);
    if(t.id==='truth'){assert.equal(mission.hold.total,45);assert.equal(mission.resonance,true);}
    if(t.id==='extract')assert.equal(mission.hold.total,22);
    g.time+=mission.hold.total+1;mission.update();g.enemies=[];mission.update();
   }
   for(let j=0;j<3&&mission.stage===i;j++){g.enemies=[];mission.update();}
   assert.equal(mission.stage,i+1,t.id);
   if(i===11){
    const retry=makeMission(makeGame(characterId),characterId);
    retry.start({resume:true});assert.equal(retry.stage,12);
   }
  }
  assert.equal(mission.completed,true);
  assert.deepEqual(done,['fin']);
  assert.ok(said.includes('s4-1')&&said.includes('truth')&&said.includes('fin'));
 }
 assert.ok([...box.keys()].every(k=>k.startsWith(L.CHECKPOINT_NAMESPACE)));
});

test('the extraction stays behind the gate and cannot start from the forecourt',()=>{
 const g=makeGame(),traverse=g.traversal;
 const p={x:9.62,z:-223.57,y:.54,elevation:.54};
 assert.equal(traverse.canWalk(p.x,-223.92,.55,p),false);
 assert.equal(L.canActivate(L.INTERACTIONS.at(-1),p),false);
 traverse.setCoreOpen(true);
 assert.equal(traverse.canWalk(p.x,-223.92,.55,p),true);
 assert.equal(L.canActivate(L.INTERACTIONS.at(-1),{x:9.62,z:-227.05,elevation:.54}),true);
 assert.ok(L.buildCollisions().some(p=>p.kind==='core-seal'));
 assert.ok(!L.buildCollisions({done:new Set(['s8-0'])}).some(p=>p.kind==='core-seal'));
});
test('a standard campaign save from the previous geometry resumes at the new aligned checkpoint',()=>{
 box.clear();
 const key='pink-wars-m18-checkpoint-v1-lylu';
 box.set(key,JSON.stringify({version:1,stage:20,done:Original.INTERACTIONS.slice(0,20).map(p=>p.id),reads:['ridge']}));
 const g=makeGame('lylu');
 const m=createM18Mission({game:g,characterId:'lylu',layout:L,syncRound:L.syncRound,storage,campaign:true,
  hooks:{setObstacles:(_,{done})=>g.traversal.setCoreOpen(done.has('s8-0'))}});
 m.start({resume:true});
 assert.equal(m.stageId,'extract');
 assert.deepEqual(m.reads,['ridge']);
 assert.equal(g.player.x,L.STAGES[20].checkpoint.x);
 assert.equal(g.player.z,L.STAGES[20].checkpoint.z);
 assert.ok(!g.obstacles.some(p=>p.kind==='core-seal'));
 assert.equal(m.hold,null);
});
test('refuge debrief preserves the chapter 17 → 18 → 19 sequence for both heroes',async()=>{
 const {recordHideoutArrival,nextHideoutChapter,hideoutURL,CHAPTER_ROUTES}=await import('../dist/hideout-state.js');
 for(const characterId of ['ghju','lylu']){
  const p17=recordHideoutArrival({characterId,level:17,completed:true,storage});
  assert.equal(nextHideoutChapter(p17),18);
  assert.equal(CHAPTER_ROUTES[18],'niveau18.html');
  const p18=recordHideoutArrival({characterId,level:18,completed:true,storage});
  assert.equal(nextHideoutChapter(p18),19);
  assert.equal(CHAPTER_ROUTES[19],'niveau19.html');
  assert.match(hideoutURL({characterId,level:18,entrance:'mission'}),/from=18/);
 }
});
