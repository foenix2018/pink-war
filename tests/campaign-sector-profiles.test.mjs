import test from 'node:test';
import assert from 'node:assert/strict';
import {planChapterSpaces,chapterSpaceCollisions} from '../dist/campaign-space-plan.js';
import {renderCampaignSpaces} from '../dist/campaign-space-render.js';
const f={id:'core',label:'Noyau',x:0,z:0,w:14,d:12,height:0};
const profile={core:{wanted:1,compactSizes:[[4,4]],positions:[.96,.70,.40,.10],theme:{type:'server',labels:['SUPERVISION OPTIQUE']}}};
const inputs={chapter:14,floors:[f],rooms:[],base:[],route:[[0,0,-6],[0,0,6]],interactions:[],heightAt:()=>0,sectorProfiles:profile};
test('Compact authored sector profile fills narrow service bay without closing main spine',()=>{
 const p=planChapterSpaces(inputs);
 assert.equal(p.coverage[0].count,1);
 assert.equal(p.shelters[0].title,'SUPERVISION OPTIQUE');
 const col=chapterSpaceCollisions(p);
 assert.ok(col.length>0);
 for(const c of col)if(c.y<1.8)assert.ok(Math.abs(c.x)-c.hx>=1.9,c.id);
 const door=p.doors[0];assert.ok(door.gap>=2.7&&door.gap<=2.8);
 const calls=[];renderCampaignSpaces(p,{box(...args){calls.push(args)},beam(){},sign(){},light(){},floors:[f]});
 for(const c of p.walls)assert.ok(calls.some(([x,y,z,w,h,d])=>x===c.x&&y===c.y+c.h/2&&z===c.z&&w===c.w&&h===c.h&&d===c.d),c.id);
});
test('Blocked or incomplete sectors remain explicitly unresolved',()=>{
 const p=planChapterSpaces({...inputs,base:[{x:0,z:0,y:0,hx:10,hz:10,height:4}]});
 assert.equal(p.coverage[0].count,0);assert.equal(p.omitted[0].id,'core');
 const partial=planChapterSpaces({...inputs,sectorProfiles:{core:{...profile.core,wanted:3}}});
 assert.ok(partial.coverage[0].count<3);assert.ok(partial.omitted.some(x=>x.id==='core'&&x.wanted===3));
});
for(const [n,id,title] of [[14,'pink','CONVERGENCE'],[16,'access','SAS PINK'],[20,'sector-7','SÉPARATION']])test('M'+n+' sector is explicitly audited after targeted modelling',async()=>{
 const L=await import('../dist/m'+n+'-layout.js');const p=L.chapterSpaces();const c=p.coverage.find(x=>x.id===id);assert.ok(c);
 const spaces=[...p.rooms,...p.shelters].filter(s=>s.room===id);
 assert.equal(c.count,spaces.length);
 for(const s of spaces){assert.ok(s.title.startsWith(title));assert.ok(p.walls.some(w=>w.id.startsWith(s.id+'-')));assert.ok(p.furniture.some(f=>f.id.startsWith(s.id+'-')));}
 if(c.count<c.wanted)assert.ok(p.omitted.some(o=>o.id===id));
});
