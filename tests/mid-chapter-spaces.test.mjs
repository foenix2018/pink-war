import test from 'node:test';
import assert from 'node:assert/strict';
import {chapterSpaceCollisions} from '../dist/campaign-space-plan.js';
import {renderCampaignSpaces} from '../dist/campaign-space-render.js';
for(const [chapter,filename,expected] of [[4,'m04-layout',3],[5,'ligne9-layout',3],[6,'m06-layout',4],[8,'m08-layout',3]])test('M'+chapter+' service rooms, doors, equipment and real component colliders',async()=>{
 const L=await import('../dist/'+filename+'.js');const p=L.midChapterSpaces(),cols=chapterSpaceCollisions(p);
 assert.equal(p.coverage.length,expected);
 assert.equal(p.omitted.length,0);
 assert.equal(p.shelters.length,expected);
 const rendered=[];renderCampaignSpaces(p,{box(...v){rendered.push(v)},beam(){},sign(){},light(){},floors:p.shelters.map(s=>({id:s.room,height:s.y}))});
 for(const c of cols)assert.ok(rendered.some(([x,y,z,w,h,d])=>Math.abs(x-c.x)<1e-8&&Math.abs(z-c.z)<1e-8&&Math.abs(y-c.y-c.height/2)<1e-8&&Math.abs(w-2*c.hx)<1e-8&&Math.abs(d-2*c.hz)<1e-8&&Math.abs(h-c.height)<1e-8),c.id);
 const full=L.buildCollisions({open:L.DOORS.map(d=>d.id)});
 for(const c of cols)assert.ok(full.some(o=>o.id===c.id),c.id);
 const hit=(c,x,y,z)=>c.y<y+1.8&&c.y+c.height>y+.12&&Math.abs(c.x-x)<c.hx+.55&&Math.abs(c.z-z)<c.hz+.55;
 for(const q of [...L.INTERACTIONS,...L.STAGES.map(s=>s.checkpoint)])assert.ok(!cols.some(c=>hit(c,q.x,q.y||0,q.z)),q.id||'checkpoint');
 for(const s of p.shelters){const d=p.doors.find(d=>d.id===s.id+'-door'),qx=d.axis==='z'?Math.sign(s.x-d.x):0,qz=d.axis==='x'?Math.sign(s.z-d.z):0;for(let t=-1;t<=1;t+=.25)assert.ok(!cols.some(c=>hit(c,d.x+qx*t,d.y,d.z+qz*t)),s.id);}
});
