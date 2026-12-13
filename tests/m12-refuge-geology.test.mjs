import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {FLOORS,ROAD_DECKS,BUILDINGS} from '../dist/m12-layout.js';
import {REFUGE_SPURS,REFUGE_CAMP,ENTRY_CONTROL_ROOM} from '../dist/m12-refuge-shell-plan.js';
import {sculptRefugeSpur,sculptRefugeFoundation} from '../dist/m12-refuge-geology.js';

const make=compact=>[
 ...REFUGE_SPURS.map((f,i)=>sculptRefugeSpur(T,f,i,{compact})),
 ...FLOORS.map((f,i)=>sculptRefugeFoundation(T,f,i,{compact})),
];
const bounds=g=>new T.Box3().setFromBufferAttribute(g.attributes.position);
const vec=(p,i)=>new T.Vector3().fromBufferAttribute(p,i);

test('the 17 visual-only rock bodies are closed, deterministic and cheaper on compact',()=>{
 const full=make(false),again=make(false),mobile=make(true);
 for(const [i,g] of full.entries()){
  assert.deepEqual(g.attributes.position.array,again[i].attributes.position.array);
  assert.ok(mobile[i].index.count<g.index.count);
 }
 for(const g of [...full,...mobile]){
  const p=g.attributes.position,idx=g.index.array,edges=new Map();
  assert.ok(p.array.every(Number.isFinite));
  assert.ok(g.attributes.uv.array.every(Number.isFinite));
  for(let i=0;i<idx.length;i+=3){
   const [a,b,c]=idx.subarray(i,i+3);
   assert.ok(vec(p,b).sub(vec(p,a)).cross(vec(p,c).sub(vec(p,a))).lengthSq()>1e-8);
   for(const [u,v] of [[a,b],[b,c],[c,a]]){
    const key=[Math.min(u,v),Math.max(u,v)].join(':');
    edges.set(key,(edges.get(key)??0)+(u<v?1:-1));
   }
  }
  assert.ok([...edges.values()].every(n=>n===0));
  g.dispose();
 }
 again.forEach(g=>g.dispose());
 const count=group=>group.reduce((n,g)=>n+g.index.count/3,0);
 assert.ok(count(full)<8000);assert.ok(count(mobile)<5600);
});

test('outcrops have split fault faces and broad uneven crests, not pointed cones',()=>{
 for(const [i,anchor] of REFUGE_SPURS.entries())for(const compact of [false,true]){
  const g=sculptRefugeSpur(T,anchor,i,{compact}),p=g.attributes.position,b=bounds(g);
  assert.equal(b.min.y,-51);
  assert.ok(b.containsPoint(new T.Vector3(anchor[0],anchor[2],anchor[1])));
  assert.ok(b.max.y<anchor[2]+7);
  const n=(p.count-2)/7,top=vec(p,6*n),cap=vec(p,p.count-2),far=vec(p,6*n+n/2);
  assert.ok(top.distanceTo(far)>5,'ample crest span');
  assert.ok(cap.y<b.max.y-1,'cap does not create a summit point');
  const radii=Array.from({length:n},(_,k)=>Math.hypot((p.getX(3*n+k)-anchor[0])/anchor[3],(p.getZ(3*n+k)-anchor[1])/anchor[4]));
  assert.ok(radii.some((r,k)=>k%3===2&&r<radii[k-1]-.03),'visible recessed fault');
  g.dispose();
 }
});

test('both rock profiles clear the complete road ribbon and buildings',()=>{
 for(const compact of [false,true]){
  const geology=make(compact),material=new T.MeshBasicMaterial({side:T.DoubleSide});
  const meshes=geology.map(g=>new T.Mesh(g,material)),ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
  function clears(x,y,z){
   ray.set(new T.Vector3(x,y+100,z),down);
   const p=ray.intersectObjects(meshes,false)[0]?.point;
   assert.ok(!p||p.y<=y-.03,`rock clears deck at ${x},${y},${z}; got ${p?.y}`);
  }
  const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  for(const d of ROAD_DECKS)for(let k=0;k<=20;k++){
   const a=lerp(...d.edges[0],k/20),b=lerp(...d.edges[1],k/20);
   for(let j=0;j<=4;j++)clears(...lerp(a,b,j/4));
  }
  for(const [x,z,y,w,d] of BUILDINGS.concat([ENTRY_CONTROL_ROOM,...REFUGE_CAMP].map(p=>[p.x,p.z,p.y,p.w,p.d]))){
   for(const u of [-.49,0,.49])for(const v of [-.49,0,.49])clears(x+u*w,y,z+v*d);
  }
  for(const [i,f] of FLOORS.entries())assert.ok(bounds(geology[REFUGE_SPURS.length+i]).max.y<=f.height-1.22);
  material.dispose();geology.forEach(g=>g.dispose());
 }
});
