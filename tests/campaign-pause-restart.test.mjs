import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {missionRestartURL,finishMissionRestart,addMissionRestartActions} from '../dist/mission-restart.js';
import {m01PauseCheckpoint,m01CheckpointFlags} from '../dist/m01bis-pause-checkpoint.js';
import {m02PauseCheckpoint} from '../dist/m02bis-pause-checkpoint.js';
import {canOccupy as canOccupy1,START,GREENHOUSE_END} from '../dist/m01bis-world.js';
import {validateM02CampaignSave} from '../dist/m02-campaign-checkpoint.js';
const read=n=>readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');

test('restart changes only one-shot navigation controls, preserving all play options',()=>{
 const href='https://pink-war.vercel.app/niveau1bis.html?character=lylu&official=1&quality=performance&renderer=webgl&view=third&restart=stale#mission';
 for(const [kind,resume] of [['level','0'],['checkpoint','1']]){
  const url=missionRestartURL(href,kind),p=new URL(url).searchParams;
  assert.equal(p.get('resume'),resume);assert.equal(p.get('pause-restart'),kind);
  assert.equal(p.has('restart'),false);
  for(const [k,v] of [['character','lylu'],['official','1'],['quality','performance'],['renderer','webgl'],['view','third']])assert.equal(p.get(k),v);
  let final;assert.equal(finishMissionRestart(url,clean=>{final=new URL(clean)}),true);
  assert.equal(final.hash,'#mission');assert.equal(final.searchParams.has('resume'),false);assert.equal(final.searchParams.has('pause-restart'),false);
 }
 assert.equal(finishMissionRestart(href,()=>assert.fail('never consume an external resume setting')),false);
});
test('checkpoint button is direct, full reset confirms and declining does nothing',async()=>{
 const buttons=[],container={ownerDocument:{createElement:()=>({dataset:{},addEventListener(_,fn){this.act=fn;}})},querySelector:()=>null,append:b=>buttons.push(b)};
 let restart=0,checkpoint=0,allowed=false;
 addMissionRestartActions(container,{onRestart:()=>restart++,onCheckpoint:()=>checkpoint++,confirmRestart:()=>allowed});
 assert.deepEqual(buttons.map(b=>b.textContent),['Recommencer depuis le dernier checkpoint','Recommencer le niveau']);
 await buttons[0].act();await buttons[1].act();
 assert.equal(checkpoint,1);assert.equal(restart,0);
 allowed=true;await buttons[1].act();assert.equal(restart,1);
});
test('Level 1 always has a collision-safe route anchor and retries the lift before descent',()=>{
 const blocked={x:100000,z:100000,yaw:3};
 for(let stage=0;stage<GREENHOUSE_END;stage++){
  const p=m01PauseCheckpoint(stage,blocked);
  const clear=(x,z)=>canOccupy1(x,z,.29,...m01CheckpointFlags(p.stage));
  assert.ok(clear(p.x,p.z),stage);
  assert.ok([[.6,0],[-.6,0],[0,.6],[0,-.6]].some(([x,z])=>clear(p.x+x,p.z+z)),stage);
 }
 assert.deepEqual(m01PauseCheckpoint(0),{stage:0,...START});
 assert.equal(m01PauseCheckpoint(28).stage,27);
});
test('Level 2 objective anchors pass the official save validator with both heroes',()=>{
 for(const hero of ['ghju','lylu'])for(let i=0;i<23;i++){
  const p=m02PauseCheckpoint(i);
  assert.ok(validateM02CampaignSave({version:1,hero,yaw:0,...p},hero),i);
 }
});
test('20 launch pages wire both commands and the authored checkpoint path',()=>{
 const map={1:['niveau1bis','m01bis-play'],2:['niveau2','m02bis-play'],5:['ligne9','ligne9'],7:['foret','niveau7']};
 for(let i=1;i<=20;i++){
  const [page,boot]=map[i]??Array(2).fill('niveau'+i);
  assert.match(read(page+'.html'),new RegExp(boot+'\\.js\\?v=[^"\']*pause-restart-1'),'page '+i);
  const code=read(boot+'.js');
  if(i<3)assert.match(code,/addMissionRestartActions\([^;]+onRestart:[^;]+onCheckpoint:/);
  else{
   assert.match(code,/fracture-menu\.js\?v=pause-restart-1/);
   assert.match(code,i===19?/onCheckpoint:\(\)=>\{[^}]*begin\(true\)/:/onCheckpoint:retryMissionCheckpoint/);
   if(i!==19)assert.match(code,/function retryMissionCheckpoint\(\).*restoreCheckpoint\(/);
  }
 }
});
