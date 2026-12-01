import test from 'node:test';
import assert from 'node:assert/strict';
import {bedLevels} from '../dist/level-sounds.js';
import {companionChannel} from '../dist/companion-cue.js';
import * as A from '../dist/m01-extension-layout.js';
import * as B from '../dist/m02-extension-layout.js';
import * as C from '../dist/m03-layout.js';
import {QUALITY_FURNISHINGS,qualityFurnishings} from '../dist/spatial-quality-layout.js';
test('chapter-specific recording beds: dry M01, shelter M02, industry M03',()=>{
 assert.equal(bedLevels(1,null,false).rain,0);assert.equal(bedLevels(1,'serveur',true).fans,.85);
 assert.equal(bedLevels(2,'coffre',true).fans,1);assert.equal(bedLevels(2,'dispensaire',true).rain,0);
 assert.equal(bedLevels(3,'usine',true).machinery,1);
});
test('AI radio cues recognize both identities and do not play for the heroes',()=>{
 assert.equal(companionChannel('GAB-1'),'gaby');assert.equal(companionChannel('CAR-14'),'cara');assert.equal(companionChannel('GHJU'),null);
});
test('furnishing admission rejects collisions and protected objectives',()=>{
 const p=QUALITY_FURNISHINGS.m01[0],x=p[2],z=p[3];
 assert.ok(!qualityFurnishings('m01',[{x,z,hx:1,hz:1,height:3}],[]).some(o=>o.id==='quality-'+p[0]));
 assert.ok(!qualityFurnishings('m01',[],[{x,z,radius:3}]).some(o=>o.id==='quality-'+p[0]));
});
for(const [id,L,build] of [['m01',A,A.extensionObstacles],['m02',B,B.extensionObstacles],['m03',C,C.extraObstacles]])test(id+' furnishing collision objects are finite and leave objectives clear',()=>{
 const props=build().filter(o=>o.kind==='quality-furnishing');
 assert.ok(props.length>0,id+' has no admitted additions');
 for(const p of props){assert.ok([p.x,p.z,p.hx,p.hz,p.height].every(Number.isFinite));for(const q of L.INTERACTIONS)assert.ok(Math.abs(p.x-q.x)>p.hx+.45||Math.abs(p.z-q.z)>p.hz+.45,p.id+' '+q.id);}
});
