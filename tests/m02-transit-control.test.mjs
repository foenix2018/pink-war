import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {M02_TRANSIT_SCAN,M02_TRANSIT_DESK,M02_TRANSIT_BOLLARDS} from '../dist/m02-transit-control-plan.js';
import {DOORS,INTERACTIONS,ENCOUNTERS,extensionObstacles} from '../dist/m02-extension-layout.js';
import {createM02TransitControl} from '../dist/m02-blender-transit-control.js';
const file=readFileSync(new URL('../dist/assets/m02-tour-controle.glb.gz',import.meta.url));
const raw=gunzipSync(file);
const load=()=>new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'').then(r=>r.scene);
const overlap=(a,b)=>Math.abs(a.x-b.x)<a.hx+b.hx&&Math.abs(a.z-b.z)<a.hz+b.hz;

test('the parvis keeps its six-metre centre lane and the hall retains the original badge route',async()=>{
 const model=await load(),obstacles=extensionObstacles({open:DOORS.map(d=>d.id)});
 assert.equal(DOORS.find(d=>d.id==='tour').width,6);
 const route={x:0,z:-83,hx:3,hz:5.7};
 const badge=INTERACTIONS.find(s=>s.id==='badge');assert.deepEqual([badge.x,badge.z],[0,-89.4]);
 for(const [name,positions,kind] of [['Desk',[M02_TRANSIT_DESK],'security-desk'],['Scanner',M02_TRANSIT_SCAN,'scanner'],['Bollard',M02_TRANSIT_BOLLARDS,'transit-bollard']]){
  const node=model.getObjectByName(name);assert.ok(node);
  const a=new T.Box3().setFromObject(node);
  for(const p of positions){
   const o=obstacles.find(q=>q.kind===kind&&q.x===p.x&&q.z===p.z);
   assert.ok(o&&!overlap(o,route));
   assert.ok(a.min.x>=-o.hx&&a.max.x<=o.hx&&a.min.z>=-o.hz&&a.max.z<=o.hz&&a.min.y>=0&&a.max.y<=o.height+.05,JSON.stringify({name,a}));
   assert.ok(!ENCOUNTERS.tour.units.some(v=>overlap(o,{...v,hx:.8,hz:.8})));
   assert.ok(!overlap(o,{...badge,hx:1.02,hz:1.02}));
  }
 }
});
test('new equipment is instanced, loaded locally and replaced atomically or not at all',async()=>{
 assert.ok(file.byteLength<36000);
 for(const succeeds of [true,false]){
  const scene=new T.Scene(),group=new T.Group();scene.add(group);let calls=0;
  const kit=createM02TransitControl(T,group,{load:async()=>{calls++;if(!succeeds)throw Error('offline');return load();}});
  const fallback=[];
  for(const [name,items] of [['Desk',[M02_TRANSIT_DESK]],['Scanner',M02_TRANSIT_SCAN],['Bollard',M02_TRANSIT_BOLLARDS]])for(const item of items){
   const mesh=new T.Group();fallback.push(mesh);group.add(mesh);kit.add(name,item,mesh);
  }
  kit.update({x:1,z:55});assert.equal(calls,0);
  kit.update({x:1,z:-77});await new Promise(r=>setImmediate(r));assert.equal(calls,1);
  assert.equal(kit.stats().state,succeeds?'ready':'fallback');
  assert.ok(fallback.every(o=>o.visible===!succeeds));
  if(succeeds){
   assert.ok(kit.stats().meshes<=9&&kit.stats().triangles<8500);
   assert.ok(group.children.at(-1).children.filter(o=>o.name.includes('Bollard')).every(o=>o.isInstancedMesh&&o.count===4));
  }
 }
});
