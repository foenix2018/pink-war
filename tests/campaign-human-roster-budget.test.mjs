import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {CAMPAIGN_ORDRE_STATIONS} from '../dist/campaign-human-stations.js';
import {M01_ORDRE_STATIONS} from '../dist/m01-ordre-post.js';
import {M02_ORDRE_STATIONS} from '../dist/m02-ordre-guards.js';
import {QUAY_WATCH_ACCESS} from '../dist/m08-quay-enclosure.js';
import {attachJanusGuards,janusGuardPosts} from '../dist/m08-augmented-guards.js';
import {janusGuardRoster,JANUS_EXTRA_GUARDS} from '../dist/m08-ordre-reinforcements.js';
import * as L from '../dist/m08-layout.js';
import {createGuardParts} from '../dist/m08-guard-neutralization.js';

test('82 unique optional guards; compact opening and refuge; no level over six',()=>{
 const janus=janusGuardPosts(QUAY_WATCH_ACCESS);
 const levels={...CAMPAIGN_ORDRE_STATIONS,1:M01_ORDRE_STATIONS,2:M02_ORDRE_STATIONS,8:[...janus,...JANUS_EXTRA_GUARDS]};
 const all=Object.values(levels).flat();
 assert.equal(Object.keys(levels).length,20);assert.equal(all.length,82);
 assert.equal(new Set(all.map(p=>p.id)).size,82);
 assert.equal(levels[1].length,1);assert.equal(levels[5].length,1);assert.equal(levels[12].length,1);
 for(const n of [3,8,15,18])assert.equal(levels[n].length,6);
 assert.ok(Object.values(levels).every(a=>a.length<=6));
});
test('JANUS extra stations preserve default guards, clear closed and open floors and have separate loot',()=>{
 const native=janusGuardPosts(QUAY_WATCH_ACCESS),order=L.STAGES.map(s=>s.id);
 const map={traversal:L.createTraversal(),obstacles:L.buildCollisions()};
 const {stations,policy}=janusGuardRoster(native,QUAY_WATCH_ACCESS,map,order);
 assert.equal(stations.length,6);
 for(let i=0;i<3;i++){assert.equal(stations[i].id,native[i].id);assert.deepEqual(policy.plan(stations[i]).route,policy.plan(native[i]).route);}
 for(const s of stations.slice(3)){
  const plan=policy.plan(s);
  assert(!policy.visible(s,{stage:'entree'}));assert(policy.visible(s,{stage:s.stage}));
  const walls=[map.obstacles,L.buildCollisions({open:L.DOORS.map(d=>d.id),serviceOpen:L.janusServiceDoors().map(d=>d.id)})];
  for(const obstacles of walls){
   const ctx={stage:s.stage,obstacles,player:{x:999,z:999,elevation:0}};
   assert(policy.active(s,ctx));
   let a=s;for(const b of s.route){for(let j=0;j<=20;j++)assert(policy.walkable(plan,{x:a.x+(b.x-a.x)*j/20,y:s.y,z:a.z+(b.z-a.z)*j/20},ctx),s.id);a=b;}
  }
 }
 const mem=new Map(),storage={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)};
 const ids=JANUS_EXTRA_GUARDS.map(p=>p.id),parts=createGuardParts('ghju',storage,ids);
 assert(parts.collect(ids[0]));assert(!parts.collect(ids[0]));
 assert(createGuardParts('ghju',storage,ids).has(ids[0]));
 assert(!createGuardParts('lylu',storage,ids).has(ids[0]));
});
test('six fitted guards share textures, not bones; only three draw and decide on low',async()=>{
 const saved={fetch:globalThis.fetch,self:globalThis.self,createImageBitmap:globalThis.createImageBitmap};
 globalThis.self=globalThis;
 globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}});
 globalThis.fetch=async (url,options)=>{
  if(String(url).startsWith('file:')){const f=new URL(url);f.search='';return new Response(await readFile(f));}
  return saved.fetch(url,options);
 };
 try{
  const scene=new T.Scene(),policy={plan:p=>({home:p,kind:'poste',bounds:[-20,20,-7,7],route:[]}),visible:()=>true,active:()=>true,walkable:()=>true};
  const points=[-10,-9,0,1.9,10,12],stations=points.map((x,i)=>({id:'guard-'+i,x,y:0,z:0,yaw:0,duty:'veille',role:'vigie',phase:i*3,weapon:'VIGIE-8'}));
  const guards=attachJanusGuards(T,scene,[],{stations,low:true,policy});
  try{
   assert.ok(await guards.ready,guards.stats().error);
   const bodies=[];
   for(let i=1;i<=6;i++){
    const rig=scene.getObjectByName('NOX-Rig-'+i);assert.ok(rig);
    let skin;rig.traverse(m=>{if(m.isSkinnedMesh&&m.name.startsWith('Visage'))skin=m;});
    assert.ok(skin.skeleton.bones.every(b=>{for(let p=b;p;p=p.parent)if(p===rig)return true;return false;}));
    bodies.push(skin);
   }
   assert.notEqual(bodies[0].skeleton.bones[0],bodies[3].skeleton.bones[0]);
   assert.equal(bodies[0].material,bodies[3].material);
   const simulate=(x,t)=>{
    const player={x,z:4,elevation:0};guards.setView({stage:'test',player,wall:()=>false});
    guards.update(t,{x,y:1.55,z:4});
    guards.stepDefense(.05,t,{active:true,stage:'test',player,wall:()=>false,obstacles:[]});
    const status=guards.stats();assert.equal(status.posts.length,6);assert.ok(status.budget.active<=3);
    return status.posts.filter(p=>p.visible).map(p=>p.id);
   };
   assert.equal(simulate(-9,2).length,3);
   const visible=simulate(11,3);assert.equal(visible.length,3);assert(visible.includes('guard-5'));
   const hiddenShot=guards.hitbox({x:-10,y:1.2,z:-1},{x:-10,y:1.2,z:1},1);
   assert.equal(hiddenShot,null);
  }finally{guards.dispose();}
 }finally{for(const [k,v] of Object.entries(saved))if(v===undefined)delete globalThis[k];else globalThis[k]=v;}
});
