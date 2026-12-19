import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {M07_EXIT_STATIONS,m07ExitLane,m07ExitLaneLift,exitFlagPlan,makeExitFlags,makeM07ExitLane,buildM07ExitConnection} from '../dist/m07-exit-connection.js';
const h=(x,z)=>Math.sin(x*.15)*.6+Math.cos(z*.13)*.46;
test('le tracé garde tous les points de passage et se termine de manière continue',()=>{
 for(const [z,x,w] of M07_EXIT_STATIONS){
  const lane=m07ExitLane(z);
  assert.ok(Math.abs(lane.x-x)<1e-8);
  assert.equal(lane.half,w);
 }
 assert.equal(m07ExitLane(54.11),null);
 assert.ok(m07ExitLaneLift(54.1,1)<0);
});
for(const low of [true,false])test('chemin indexé, groupes exacts et raccord au terrain '+low,()=>{
 const g=makeM07ExitLane(T,h,{low}),p=g.attributes.position;
 assert.equal(g.groups[0].count+g.groups[1].count,g.index.count);
 for(let i=0;i<p.count;i++)assert.ok(Math.abs(p.getY(i)-h(p.getX(i),p.getZ(i)))<.073);
 assert.ok(g.attributes.color.array.every(c=>c>=0&&c<=1));
});
test('les dalles Blender sont indexées, incrustées et plus légères',()=>{
 const g=makeExitFlags(T,h),p=g.attributes.position,n=exitFlagPlan().length;
 assert.equal(p.count,14*n);assert.equal(g.index.count,57*n);
 for(let i=0;i<p.count;i++)assert.ok(p.getY(i)-h(p.getX(i),p.getZ(i))<.069);
 const i=n*7, m=new T.Mesh(g,new T.MeshBasicMaterial());
 const t=exitFlagPlan()[3];const r=new T.Raycaster(new T.Vector3(t.x,5,t.z),new T.Vector3(0,-1,0));
 assert.ok(i>0&&r.intersectObject(m).length>0,'surface visible depuis le dessus');
});
for(const low of [true,false])test('la rigole garde les cinq lots et ne crée aucune collision '+low,async()=>{
 const scene=new T.Scene(),loader={load(_url,ok){ok(new T.Texture());}};
 const r=buildM07ExitConnection(T,scene,h,{low,loader});
 assert.equal(r.stats.batches,5);
 assert.equal(r.root.children.length,4);
 assert.deepEqual(await r.ready,[true,true]);
 assert.equal(r.root.children.at(-1).material.name,'Caillebotis galvanisé');
});
