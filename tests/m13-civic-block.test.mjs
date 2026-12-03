import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CIVIC_BLOCK,CIVIC_POSES,civicCue,residentPose} from '../dist/m13-civic-block.js';
import {inside,INTERACTIONS} from '../dist/m13-layout.js';
import {linesFor,ENDING} from '../dist/m13-story.js';

test('civic architecture and all resident positions stay on their non-playable podium',()=>{
 for(let z=CIVIC_BLOCK.z1;z<=CIVIC_BLOCK.z2;z++){
  for(let x=CIVIC_BLOCK.x1;x<=CIVIC_BLOCK.x2;x++)assert.equal(inside(x,z),false,JSON.stringify([x,z]));
 }
 const cue=civicCue([],5);
 assert.equal(cue.state,'pending');assert.equal(civicCue(['security-data'],5).state,'exception');
 for(let i=0;i<CIVIC_POSES.length;i++)for(let t=0;t<45;t+=.42){
  const a=residentPose(i,t,cue);
  assert.ok(a.x>CIVIC_BLOCK.x1&&a.x<CIVIC_BLOCK.x2&&a.z>CIVIC_BLOCK.z1&&a.z<CIVIC_BLOCK.z2);
 }
 assert.equal(residentPose(0,7,cue,true).walk,0);
});
test('N13 reveals the role of PINK but holds the family reveal for N15',()=>{
 assert.match(linesFor('verite').map(l=>l.text).join(' '),/identités sont encore scellées/);
 assert.doesNotMatch(JSON.stringify(ENDING)+JSON.stringify(linesFor('verite')),/Gabrielle|Carla|petites sœurs/);
 assert.ok(INTERACTIONS.find(i=>i.id==='verite'));
});
