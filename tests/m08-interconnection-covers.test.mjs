import test from 'node:test';
import assert from 'node:assert/strict';
import {AREAS,FLOORS,LIFT} from '../dist/m08-layout.js';
import {janusRoofBands} from '../dist/m08-joint-roofs.js';
import {planM08InterconnectionCovers,renderM08InterconnectionCovers} from '../dist/m08-interconnection-covers.js';
const area=AREAS.find(a=>a.id==='centre'),bands=janusRoofBands(area),plans=planM08InterconnectionCovers(area);

test('the pressed shells sit fully on the two southern bands and stay clear of all light slots',()=>{
 assert.equal(plans.length,2);
 for(const [i,p] of plans.entries()){
  const b=bands.at(i-2);
  assert.ok(p.z1-.018>b.from&&p.z2+.018<b.to);
  assert.ok(p.section.every(([x,y])=>x>area.x1&&x<area.x2&&y>=area.roof-.014));
  assert.ok(p.section[0][1]===p.base&&p.section.at(-1)[1]===p.base);
  assert.ok(p.section.every(([x],k)=>k===0||x>p.section[k-1][0]));
 }
 assert.ok(FLOORS.every(f=>f.x2<area.x1||f.x1>area.x2||f.z2<plans[0].z1||f.z1>plans.at(-1).z2));
 assert.ok(LIFT.x-LIFT.hx>area.x2);
 assert.notEqual(plans[0].section.length,plans[1].section.length);
 assert.equal(planM08InterconnectionCovers(AREAS[0]).length,0);
});
test('upward skins and outward sealed ends form in existing material batches',()=>{
 const M=Object.fromEntries(['graphite','steel','corrugated','aegis','plate'].map(x=>[x,x]));
 let n=0;
 const r=renderM08InterconnectionCovers(AREAS,M,(m,p,u,v,t)=>{
  n+=t?1:2;assert.ok(m&&[...p,...u,...v].every(Number.isFinite));
  const cross=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  if(Math.abs(cross[2])<1e-8)assert.ok(cross[1]>0);
  else assert.ok(plans.some(a=>cross[2]>0?Math.abs(p[2]-a.z2)<.019:Math.abs(p[2]-a.z1)<.019));
 });
 assert.equal(r.triangles,n);assert.ok(n>90&&n<180);
});
