import test from 'node:test';
import assert from 'node:assert/strict';
import {HELIX_BUILDING as b} from '../dist/m08-layout.js';
import {JANUS_FACADE_PLATE as p} from '../dist/m08-route-plates.js';
import {helixHeadhouses,renderM08HelixEnvelope} from '../dist/m08-helix-envelope.js';
test('the industrial headquarters gain two asymmetric volumes without blocking their cooling bays',()=>{
 const heads=helixHeadhouses(b);assert.equal(heads.length,2);
 for(const a of heads){
  assert.ok(a.z1>b.z1&&a.z2<b.z2);
  assert.ok(a.p.every(([x,y])=>x>b.x1&&x<b.x2&&y>=b.h));
  assert.ok(a.p.every(([x],i)=>!i||x>=a.p[i-1][0]));
  assert.ok([-20,0,20].every(z=>z+3<a.z1||z-3>a.z2));
 }
 assert.notEqual(Math.max(...heads[0].p.map(t=>t[1])),Math.max(...heads[1].p.map(t=>t[1])));
});
test('fascia geometry does not overlap the mounted JANUS sign or floor',()=>{
 const M=new Proxy({},{get:(_,key)=>key});
 const Q=[],B=[],P=[];
 const result=renderM08HelixEnvelope(b,M,{quad:(...v)=>Q.push(v),box:(...v)=>B.push(v),piece:(...v)=>P.push(v),low:true});
 assert.equal(result.headhouses,2);
 assert.ok(result.ventFields>=8);
 assert.ok(Q.every(([,o])=>o[1]>=4));
 assert.ok(P.every(([,x,y,z,w,h])=>Math.abs(x-p.x)>w/2+p.w/2||y+h<p.y-p.h/2||y>p.y+p.h/2));
 assert.ok(Q.length*2+B.length*12+P.length*12<550);
});
