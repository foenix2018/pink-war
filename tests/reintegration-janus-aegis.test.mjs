import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {buildExfilShell} from '../dist/m08-exfil-shell.js';
import {createCourTree} from '../dist/aegis-cour-tree.js';
import {LIFT} from '../dist/m08-layout.js';
test('JANUS new architecture does not occupy doorway clearance',()=>{
 const vertices=[],M=new Proxy({},{get:(_,key)=>key});
 function addBox(m,a,b,c,d,e,f){vertices.push({m,a,b,c,d,e,f});}
 function addQuad(m,p,u,w){const ps=[p,p.map((x,i)=>x+u[i]),p.map((x,i)=>x+w[i])];const range=i=>[Math.min(...ps.map(p=>p[i])),Math.max(...ps.map(p=>p[i]))];vertices.push({m,...Object.fromEntries(['ab','cd','ef'].flatMap((q,i)=>range(i).map((v,j)=>[q[j],v]))) });}
 buildExfilShell({LIFT,M,box:addBox,quad:addQuad,low:true});
 assert.ok(vertices.length>60);
 for(const p of vertices)assert.ok(p.a>=LIFT.x+2||p.b<=LIFT.x-2||p.c>4||p.e>=LIFT.z-LIFT.hz,JSON.stringify(p));
});
test('AEGIS new tree is batched, graded and stays over the original planter',()=>{
 const noop=()=>{};
 globalThis.document={createElement:()=>({getContext:()=>({beginPath:noop,ellipse:noop,fill:noop,arc:noop})})};
 const m=()=>new T.MeshStandardMaterial(),bark=m(),steel=m(),pink=m(),stone=m(),soil=m(),skyStone=m();
 const t=createCourTree(T,{low:true,bark,steel,pink,stone,soil,skyStone});
 assert.ok(t.triangles>2400&&t.triangles<9000);
 assert.ok(t.batches<=10);
 for(const child of t.root.children){
  child.geometry.computeBoundingBox();const {min,max}=child.geometry.boundingBox;
  if(child.material===stone||child.material===soil)assert.ok(max.x<=2.625&&min.x>=-2.625);
  if(child.material===skyStone){const p=child.geometry.getAttribute('position');for(let i=0;i<p.count;i++)assert.ok(Math.abs(p.getX(i))>29.5);}
 }
 t.dispose();
});
