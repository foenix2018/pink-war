import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {buildCollisions,DOORS,createTraversal} from '../dist/m06-layout.js';
import {M06_THRESHOLDS,M06_THRESHOLD_PLATES} from '../dist/m06-threshold-plates.js';
import {createM06Assembly} from '../dist/m06-assembly.js';
import {CHAIN_APRON} from '../dist/m06-chain-access.js';

const file=readFileSync(new URL('../dist/assets/m06/models/chain-access.glb.gz',import.meta.url));
const glb=gunzipSync(file),data=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)).toString().trim());
const nodes=data.nodes.filter(n=>Number.isInteger(n.mesh));
const bounds=n=>{
 const a=data.accessors[data.meshes[n.mesh].primitives[0].attributes.POSITION],t=n.translation||[0,0,0];
 assert.ok(!n.rotation&&!n.scale);return [a.min.map((x,i)=>x+t[i]),a.max.map((x,i)=>x+t[i])];
};
test('Open section between the halls still spans the original six metres and has no gate',()=>{
 assert.deepEqual(M06_THRESHOLDS.chaine,{axis:'z',fixed:40,centre:30,width:6,bottom:6,top:15});
 assert.equal(DOORS.some(d=>d.id==='chaine'),false);
 const cols=buildCollisions().filter(o=>o.kind==='wall'&&o.x===40);
 assert.ok(cols.some(o=>o.z+o.hz===27)&&cols.some(o=>o.z-o.hz===33));
 assert.equal(createTraversal().height(40,30),0);
});
test('Every addition in the crossing stays flat or above head level',()=>{
 const slabs=nodes.filter(n=>n.name.startsWith('Dalle de réparation'));
 assert.equal(slabs.length,24);
 assert.equal(nodes.filter(n=>n.name.startsWith('Cassette antidérapante')).length,12);
 for(const n of nodes){
  const [lo,hi]=bounds(n);
  if(lo[1]<.04&&hi[1]<.04) {
   assert.ok(lo[0]>=CHAIN_APRON.x1-.001&&hi[0]<=CHAIN_APRON.x2+.001,n.name);
   assert.ok(lo[2]>=CHAIN_APRON.z1-.001&&hi[2]<=CHAIN_APRON.z2+.001,n.name);
  } else if(lo[2]<33&&hi[2]>27){
   assert.ok(lo[1]>5.82,n.name);
  }
  if(n.name.startsWith('Barrette du caniveau'))assert.ok(hi[2]<27.60||lo[2]>32.40);
 }
});
test('The directional plates remain above the boxed lintel',()=>{
 const plaques=M06_THRESHOLD_PLATES.filter(p=>p.id==='chaine');
 assert.equal(plaques.length,2);
 const lintel=nodes.find(n=>n.name==='Âme du linteau'),top=bounds(lintel)[1][1];
 for(const p of plaques)assert.ok(p.y-p.h/2>top);
 assert.equal(nodes.filter(n=>n.name.startsWith('Diffuseur protégé')).length,2);
 assert.ok(file.length<48_000);
});
test('Powered arms keep cycling, cut arms park once and can restart',()=>{
 const root=new T.Group();const mats=Object.fromEntries(['plate','graphite','yellow','dark','steel','rust','oxidised'].map(k=>[k,new T.MeshStandardMaterial()]));
 const line=createM06Assembly(T,root,mats,{low:true});
 line.arm({x:61.6,z:44},0);line.arm({x:61.6,z:12},0);line.rail({x:68,z:22,hz:30});
 const [first,other]=root.children.map(o=>o.children.find(c=>c.isGroup));
 const stops=new Set();
 const work=line.update(4,true,stops,false),a=first.rotation.y;
 assert.equal(work.active,2);
 stops.add('disj-1');const cut=line.update(4.5,true,stops,false),b=first.rotation.y,c=other.rotation.y;
 assert.equal(cut.active,1);assert.notEqual(a,b);assert.equal(cut.gatesOn,2);
 // A hydraulic arm decelerates smoothly to its rest pose before it stays still.
 let still;for(let i=0;i<120;i++)still=line.update(4.5+i/60,true,stops,false,1/60);
 const parked=first.rotation.y;assert.ok(Math.abs(parked-.03)<.0001);assert.notEqual(other.rotation.y,c);assert.equal(still.active,1);
 line.update(8,true,stops,false,1/60);assert.equal(first.rotation.y,parked);
 stops.clear();assert.equal(line.update(1.7,true,stops,false).active,2);assert.notEqual(first.rotation.y,b);
 assert.equal(line.update(1.7,true,stops,true).scanning,0);
 assert.equal(line.update(1.7,false,stops,false).gatesOn,0);
});
