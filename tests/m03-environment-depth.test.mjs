import test from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {railYard,m03InteriorPanels} from '../dist/m03-environment-depth.js';
import {AREAS,extraObstacles} from '../dist/m03-layout.js';

test('the rail-yard silhouettes do not occupy any of the twelve M03 areas',()=>{
 for(const r of railYard)for(const a of AREAS){
  assert.ok(r.x-r.w/2-.65>a.x2||r.x+r.w/2+.65<a.x1||r.z-r.d/2-.65>a.z2||r.z+r.d/2+.65<a.z1,r.id+' : '+a.id);
 }
});
test('all industrial panels fit on actual solid wall spans above doors and paths',()=>{
 const panels=m03InteriorPanels();
 assert.ok(panels.length>=32&&panels.length<74);
 for(const p of panels){
  const u=p.wide?'x':'z',n=p.wide?'z':'x',hu=p.wide?'hx':'hz',hn=p.wide?'hz':'hx';
  const w=extraObstacles().find(w=>w.look===p.site&&w.kind==='wall'&&!w.y&&Math.abs(w[n]+p.dir*w[hn]-p.offset)<1e-8&&w[u]-w[hu]<p.u-p.w/2&&w[u]+w[hu]>p.u+p.w/2);
  assert.ok(w);
  assert.ok(p.y-.7>=3&&p.y+.7<w.height);
 }
});
test('the full sky plate has a compact local delivery budget',()=>{
 const s=statSync(new URL('../dist/assets/cc0-m03-env/convoi-overcast.webp',import.meta.url));
 assert.ok(s.size>1024&&s.size<25*1024);
});
