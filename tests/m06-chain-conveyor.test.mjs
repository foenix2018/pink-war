import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {buildCollisions,DOORS} from '../dist/m06-layout.js';
import {ASSEMBLY_RAIL,approachMachine,assemblyMotion,conveyorTarget} from '../dist/m06-assembly.js';
const dist=(p)=>new URL('../dist/'+p,import.meta.url);
function model(tag){
 const file=readFileSync(dist('assets/m06/models/chain-conveyor'+tag+'.glb.gz'));
 const b=gunzipSync(file),j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString().trim());
 return {file,j,nodes:j.nodes.filter(n=>Number.isInteger(n.mesh)),tris:j.meshes.flatMap(m=>m.primitives).reduce((s,p)=>s+j.accessors[p.indices].count/3,0)};
}
const full=model(''),small=model('-compact');
const art=readFileSync(dist('m06-art.js'),'utf8');
test('Both variants stay under the 1.20 m original carriage plane and inside the real collision footprint',()=>{
 const o=buildCollisions({open:DOORS.map(d=>d.id)}).find(o=>o.kind==='conveyor');
 assert.deepEqual([o.x,o.z,o.hx,o.hz,o.height],[68,22,2,30,1.2]);
 for(const {nodes,j} of [full,small]){
  const bounds=[-Infinity,Infinity];
  for(const n of nodes){
   assert.match(n.name,/^Conveyor[0-2]_(solid|detail)_/);
   assert.ok(!n.rotation&&!n.scale);const t=n.translation||[0,0,0];
   for(const p of j.meshes[n.mesh].primitives){
    const a=j.accessors[p.attributes.POSITION],lo=a.min.map((x,i)=>x+t[i]),hi=a.max.map((x,i)=>x+t[i]);
    assert.ok(lo[0]>=66&&hi[0]<=70&&lo[1]>=0&&hi[1]<=ASSEMBLY_RAIL.floor&&lo[2]>=-8&&hi[2]<=52,n.name);
    bounds[0]=Math.max(bounds[0],hi[1]);bounds[1]=Math.min(bounds[1],lo[1]);
   }
  }
  assert.ok(bounds[0]>1.19&&bounds[1]<.016);
 }
});
test('Three independently culled segments keep the five solid materials on the compact profile',()=>{
 for(let i=0;i<3;i++)assert.equal(small.nodes.filter(n=>n.name.startsWith('Conveyor'+i+'_solid_')).length,5);
 assert.equal(full.nodes.filter(n=>n.name.includes('_detail_')).length,3);
 assert.ok(small.file.length<full.file.length*.36);
 assert.ok(small.tris<full.tris*.42);
});
test('Replacement wraps the old box only; the motion and original slots remain live',()=>{
 const scene=art.slice(art.indexOf("case 'conveyor'"),art.indexOf("case 'robot-arm'"));
 assert.match(scene,/if\(!chainConveyorLoaded\)/);
 assert.match(scene,/\}\s+assembly\.rail\(o\);\s+for \(let k = 0; k < 7;/);
 assert.match(art,/chainConveyor=\{loaded:false\}/);
 // Le freinage dépend aussi du disjoncteur et conserve l’inertie après la coupure.
 assert.match(art,/conveyorTarget\(line\.running,line\.cuts\)/);
 assert.match(art,/if\(!lessMotion&&dt>0&&line\.transport>0\)for\(const c of line\.chassis\)/);
 for(const [running,cuts] of [[false,[]],[true,['disj-2']]]){
  const target=conveyorTarget(running,new Set(cuts));
  assert.equal(target,0);
  let speed=1;
  for(let i=0;i<20;i++)speed=approachMachine(speed,target,.1,.7);
  assert.equal(assemblyMotion(3,.1*speed,true),3);
 }
 assert.equal(conveyorTarget(true,new Set(['disj-1'])),1);
 assert.ok(assemblyMotion(3,.1,true)>3);
});
