import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {buildCentreShell,centreOpenings} from '../dist/m07-centre-shell.js';
import {veilleSill} from '../dist/m07-veille-sill.js';

const main=low=>{
 const parts=[],colliders=[],materials=Object.fromEntries(['concrete','metal','dark','pink','moss','rust','brokenGlass'].map(n=>[n,new T.MeshBasicMaterial()]));
 const slab=(w,h,d,x,z,y,m)=>{const a=new T.Mesh(new T.BoxGeometry(w,h,d).translate(x,y+h/2,z),m);parts.push(a);return a;};
 buildCentreShell(T,{parts,materials,slab,colliders,ground:3.8,low,x1:34,x2:66,z1:-42,z2:-20,h:8.2,kind:'main',entryX:50});
 return {parts,colliders,materials};
};
test('real transparent glazing on four sides, with fractured panes and no opaque shadow',()=>{
 const {parts}=main(true),panes=parts.filter(p=>p.material.name.includes('verre fumé transparent'));
 const expected=[[32,true],[22,false],[32,false],[22,false]].flatMap(([width,isFront])=>centreOpenings({width,height:7.8,kind:'main',isFront}).holes);
 assert.equal(panes.length,expected.length);
 for(let i=0;i<panes.length;i++){
  const p=panes[i],g=p.geometry;
  assert.equal(p.material.transparent,true);
  assert.equal(p.material.depthWrite,false);
  assert.ok(p.material.opacity<.35&&p.material.envMapIntensity>1);
  assert.equal(p.castShadow,false);
  assert.equal(g.attributes.position.count,expected[i].variant==='broken'?12:6);
  assert.ok(g.attributes.normal.array.every(Number.isFinite));
 }
});
test('clear glass exposes more than one metre of real depth on all four faces',()=>{
 const {parts}=main(true);
 const origin=[[40.4,6,-18],[68,6,-27.02],[59.6,6,-44],[32,6,-34.98]],
       dir=[[0,0,-1],[-1,0,0],[0,0,1],[1,0,0]];
 for(let i=0;i<4;i++){
  const ray=new T.Raycaster(new T.Vector3(...origin[i]),new T.Vector3(...dir[i]));
  const hits=ray.intersectObjects(parts);
  const glass=hits.find(x=>x.object.material.transparent);
  const backing=hits.find(x=>!x.object.material.transparent&&Math.abs(x.distance-3.38)<.003);
  assert.ok(glass&&glass.distance>2.25&&glass.distance<2.32);
  assert.ok(backing&&backing.distance-glass.distance>1.06);
 }
});
test('the sill projects beyond the facade, slopes outside and never closes the opening',()=>{
 const [v]=veilleSill; const max=Math.max(...v.map(p=>p[2])),min=Math.min(...v.map(p=>p[2]));
 assert.ok(max*.49-.13>.11);
 assert.ok(v.find(p=>p[2]===max)[1]<v.find(p=>p[2]===min)[1]);
 assert.ok(v.every(p=>p[1]<=0));
});
test('low and full profiles keep the same building collision envelope',()=>{
 const a=main(true),b=main(false);
 assert.deepEqual(a.colliders,b.colliders);
 assert.deepEqual(a.colliders,[{x:50,z:-31,hx:16.35,hz:11.35,ry:0,top:11.6}]);
});
