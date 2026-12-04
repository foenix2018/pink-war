import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {M13_REC03_SITE as site} from '../dist/m13-rec03-site.js';
import {createCampaignRec03} from '../dist/campaign-rec03.js';
import {ANNEX_PROPS,OBJECTIVE_STATIONS,createTraversal} from '../dist/m13-layout.js';

test('approved REC03 hangs against the existing cabinet and leaves both consoles untouched',()=>{
 const cabinet=ANNEX_PROPS.find(p=>p.id==='security-cab--1');
 assert.equal(site.x,cabinet.x);
 assert.ok(Math.abs(site.z-(cabinet.z+cabinet.d/2)-1.29*site.scale)<.02);
 assert.equal(createTraversal().height(site.x,site.z),14);
 assert.ok(OBJECTIVE_STATIONS.filter(p=>p.id.startsWith('security')).every(p=>Math.hypot(p.x-site.x,p.z-site.z)>4));
});

test('REC03 is a passive detector that stops on circuit cut or destruction',()=>{
 const rec=createCampaignRec03(T,new T.Scene(),site);
 const game={time:1,player:{x:site.x,z:site.z+2,elevation:14},blocked:()=>false,event:()=>{}};
 rec.update(game,{active:true});assert.equal(rec.snapshot().revealed,true);assert.ok(rec.snapshot().batches<=6);
 rec.update(game,{active:true,neutralized:true});assert.equal(rec.snapshot().network,false);assert.equal(rec.snapshot().health,2);
 for(let i=0;i<2;i++){assert.ok(rec.hitbox({x:site.x,y:15.3,z:site.z+2},{x:site.x,y:15.3,z:site.z},1));rec.impact(game);}
 rec.update(game,{active:true});assert.equal(rec.snapshot().health,0);assert.equal(rec.snapshot().revealed,false);
 assert.equal(rec.hitbox({x:site.x,y:15.3,z:site.z+2},{x:site.x,y:15.3,z:site.z},1),null);
 rec.dispose();
});
