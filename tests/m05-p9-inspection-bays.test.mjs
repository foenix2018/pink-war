import test from 'node:test';
import assert from 'node:assert/strict';
import {planM05InspectionBays,attachM05InspectionBays} from '../dist/m05-p9-inspection-bays.js';
test('all inspection forms seat over the old catwalks, with no low obstacle',()=>{
 const p=planM05InspectionBays();
 assert.equal(p.length,3);assert.ok(p.every(({z,a,b,top})=>(z===20.17||z===51.83)&&a>=-94&&b<=-60&&top<14));
 const polys=[],pieces=[],M=new Proxy({},{get:(v,k)=>String(k)});
 const s=attachM05InspectionBays(M,(...p)=>polys.push(p),(...p)=>pieces.push(p));
 assert.equal(s.rooms,3);assert.ok(s.panes>10&&s.panels<90);
 for(const [m,p,u,v] of polys){
  assert.ok(!!m&&[...p,...u,...v].every(Number.isFinite));
  assert.ok([p[1],p[1]+u[1],p[1]+v[1],p[1]+v[1]+u[1]].every(y=>y>9.37&&y<14));
 }
 assert.ok(pieces.every(([m,x,y])=>!!m&&Number.isFinite(x)&&y>9.37));
});
