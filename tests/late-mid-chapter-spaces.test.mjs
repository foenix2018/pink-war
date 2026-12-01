import test from 'node:test';
import assert from 'node:assert/strict';
import {chapterSpaceCollisions} from '../dist/campaign-space-plan.js';
for(const [n,wanted] of [[9,3],[10,3],[11,4],[12,4]])test('M'+n+' actual planned rooms and mission clearance',async()=>{
 const L=await import('../dist/m'+String(n).padStart(2,'0')+'-layout.js'),P=L.midChapterSpaces(),cols=chapterSpaceCollisions(P);
 assert.equal(P.shelters.length,wanted);
 assert.equal(P.omitted.length,n===9?1:0);
 if(n===9)assert.equal(P.omitted[0].id,'pavilion');
 const all=L.buildCollisions({open:L.DOORS.map(d=>d.id)});
 assert.ok(cols.every(c=>all.some(o=>o.id===c.id)));
 const hit=(c,p)=>c.y<(p.y||0)+1.8&&c.y+c.height>(p.y||0)+.12&&Math.abs(c.x-p.x)<c.hx+.55&&Math.abs(c.z-p.z)<c.hz+.55;
 for(const p of [...L.INTERACTIONS,...L.STAGES.map(s=>s.checkpoint)])assert.ok(!cols.some(c=>hit(c,p)),p.id||'checkpoint');
});
test('M13 evidence and power rooms are split into two distinct spaces',async()=>{
 const L=await import('../dist/m13-layout.js'),p=L.chapterSpaces();
 for(const sector of ['verite','noyau'])assert.equal(p.shelters.filter(s=>s.room===sector).length,2);
 assert.equal(p.omitted.length,0);
});
