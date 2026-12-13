import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {M02_PURPOSE_LAYOUT} from '../dist/m02bis-purpose-layout.js';
import {attachM02PurposeProps} from '../dist/m02bis-purpose-props.js';
import {MARKET_PROPS,STREET_PROPS,canOccupy} from '../dist/m02bis-world.js';
import {towerBlocks} from '../dist/m02bis-tower.js';
import {ENCOUNTERS} from '../dist/m02-extension-layout.js';
import {validateM02CampaignSave} from '../dist/m02-campaign-checkpoint.js';

const flags=[true,.27,true,true,true,true,true,true,true,true,true,true];
const open=(x,z)=>canOccupy(x,z,...flags);
const stages={market:8,street:11,vault:18,dock:19};

test('the seven service tableaux and their collision volumes match, without blocking old checkpoints',()=>{
 for(const [sector,spots] of Object.entries(M02_PURPOSE_LAYOUT)){
  const area=new T.Group(),root=attachM02PurposeProps(T,area,sector);
  assert.equal(root.parent,area);assert.deepEqual(root.children.map(o=>o.name),spots.map(o=>o.id));
  const blockers=sector==='market'?MARKET_PROPS:sector==='street'?STREET_PROPS:towerBlocks(true,true,true);
  for(const [i,p] of spots.entries()){
   assert.ok(blockers.some(q=>q.id===p.id&&[q.x,q.z,q.hx,q.hz,q.height].join() === [p.x,p.z,p.hx,p.hz,p.height].join()));
   const b=new T.Box3().setFromObject(root.children[i]);
   assert.ok(b.max.y<=p.height+.001&&b.min.y>=-.015&&b.min.y<=.061);
   assert.ok(b.min.x>=p.x-p.hx-.001&&b.max.x<=p.x+p.hx+.001,p.id);
   assert.ok(b.min.z>=p.z-p.hz-.001&&b.max.z<=p.z+p.hz+.001,p.id);
   assert.equal(open(p.x,p.z),false,p.id);
   const checkpoint={version:1,hero:'ghju',x:p.x,z:p.z,y:0,yaw:.61,stage:stages[sector],seenIntro:true};
   const rescued=validateM02CampaignSave(checkpoint,'ghju');
   assert.ok(rescued&&open(rescued.x,rescued.z),p.id);
   assert.equal(rescued.stage,checkpoint.stage);
   assert.equal(rescued.yaw,checkpoint.yaw);
   assert.ok(Math.hypot(rescued.x-p.x,rescued.z-p.z)<1.55);
  }
 }
});

test('service equipment leaves stage axes, interaction ranges and authored reinforcement positions free',()=>{
 const critical=[[12.12,92],[7.9,92],[0,81.2],[0,73.4],[0,53],[-7.55,14.18],[-18.6,-86.4],[-14,-88],[15.2,-88],[43,-84.6]];
 for(const [x,z] of critical)assert.ok(open(x,z),[x,z]);
 for(const [sector,names] of Object.entries({market:['eclaireurs','grille1','grille2'],vault:['coffre'],dock:['renfort','quai1','quai2','quai3']})){
  for(const name of names)for(const u of ENCOUNTERS[name].units){
   for(const p of M02_PURPOSE_LAYOUT[sector])assert.ok(Math.hypot(Math.max(0,Math.abs(u.x-p.x)-p.hx),Math.max(0,Math.abs(u.z-p.z)-p.hz))>.55,[name,p.id,u.x,u.z]);
  }
 }
});
