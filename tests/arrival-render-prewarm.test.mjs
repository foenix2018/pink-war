import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createArrivalModelWarmup,createArrivalShaderWarmup} from '../dist/campaign-encounter-performance.js';
import {createM19PatrolModelPool} from '../dist/m19-patrol-model-pool.js';
import {M19_PATROLS,createM19Patrols} from '../dist/m19bis-interior-patrols.js';
import {ArenaGame} from '../dist/game-logic.js';
import {COLLISIONS,createTraversal} from '../dist/m19bis-layout.js';
const unit=id=>({id,arrivalPending:true,arrivalVisible:false,form:'stalker'});
const flush=()=>new Promise(r=>setImmediate(r));
test('WebGL shader enqueue targets detached actor and actual lighting; skip XR/WebGPU',()=>{
 const calls=[],scene={},camera={},model={updateMatrixWorld:b=>calls.push(['matrix',b])};
 const renderer={isWebGLRenderer:true,xr:{isPresenting:false},compile:(...args)=>calls.push(args)};
 const prewarm=createArrivalShaderWarmup(renderer,scene,camera);assert.equal(prewarm(model),true);
 assert.deepEqual(calls,[['matrix',true],[model,camera,scene]]);renderer.xr.isPresenting=true;assert.equal(prewarm(model),null);
 assert.equal(createArrivalShaderWarmup({isWebGPURenderer:true},scene,camera),null);
});
test('cpu build and GPU enqueue interleave across frames; two charged portals get real models with no reveal wait',async()=>{
 const wave=[unit(1),unit(2),unit(3),unit(4),unit(5)],built=[],compile=[],discarded=[];
 const pool=createArrivalModelWarmup(e=>{built.push(e.id);return {id:e.id,parent:null};},m=>discarded.push(m.id),{limit:4,prepare:m=>{compile.push(m.id);return true;}});
 for(let i=0;i<8;i++){const total=built.length+compile.length;pool.tick(wave);assert.ok(built.length+compile.length-total<=1);await flush();}
 assert.deepEqual(built,[1,2,3,4]);assert.deepEqual(compile,built);assert.equal(pool.stats().peak,4);assert.equal(pool.stats().shaderPrepared,4);
 const a=pool.take(wave[0]),b=pool.take(wave[1]);assert.equal(a.parent,null);assert.equal(b.parent,null);assert.equal(pool.stats().immediate,0);
 pool.reset();assert.deepEqual(discarded,[3,4]);
});
test('if a shader job or actor is no longer available, reveal never waits; cancelled unpublished actor is released once',async()=>{
 const a=unit(1),b=unit(2),removed=[];let resolve;
 const w=createArrivalModelWarmup(e=>({id:e.id}),m=>removed.push(m.id),{prepare:()=>new Promise(r=>resolve=r)});
 w.tick([a]);w.tick([a]);assert.equal(w.stats().shaderInFlight,true);
 const actor=w.take(a);assert.equal(actor.id,1);w.reset();assert.deepEqual(removed,[]);resolve();await flush();assert.deepEqual(removed,[]);
 w.tick([b]);w.tick([b]);w.reset();assert.deepEqual(removed,[]);resolve();await flush();assert.deepEqual(removed,[2]);w.reset();assert.deepEqual(removed,[2]);
 const fail=createArrivalModelWarmup(e=>({id:e.id}),()=>{}, {prepare:()=>{throw Error('driver')}});fail.tick([a]);fail.tick([a]);assert.equal(fail.stats().shaderFailed,1);assert.equal(fail.take(a).id,1);
});
function fakeScene(){return {attached:[],add(m){if(m.parent===this)throw Error('reparent would dispose rig');m.parent=this;this.attached.push(m);}};}
test('N19 stocks only two of each real variant, zero builds on reveal, no detach/readd on zone transition',async()=>{
 const scene=fakeScene(),prepared=[];const pool=createM19PatrolModelPool({scene,build:form=>({userData:{},form,parent:null}),prepare:m=>{prepared.push(m.form);return true;},yieldFrame:()=>Promise.resolve()});
 await pool.prewarm();assert.deepEqual(prepared,['stalker','synth']);assert.equal(scene.attached.length,0);assert.equal(pool.stats().warmed,4);assert.equal(pool.stats().compiled,2);
 const states=[['forge',{railDone:true},[12.5,-202,-3.03]],['basin',{railDone:true,forgeDone:true},[12.5,-249,-3.07]],['tunnel',{railDone:true,forgeDone:true,basinDone:true},[27.5,-307,-3.11]],['data',{railDone:true,forgeDone:true,basinDone:true,tunnelDone:true,ascentDone:true},[83,-344.7,46.89]],['threshold',{railDone:true,forgeDone:true,basinDone:true,tunnelDone:true,ascentDone:true,cathedralDone:true,factoryDone:true},[213,-344.7,46.89]]];
 const g=new ArenaGame(COLLISIONS,()=>.5,createTraversal(),'ghju');g.configureWeaponAccess({mode:'campaign',level:19});g.nextWave=Infinity;g.toSpawn=0;g.enemies=[];
 const patrols=createM19Patrols({compact:false});let total=0;
 for(const [phase,flags,[x,z,elevation]] of states){Object.assign(g.player,{x,z,elevation,grounded:true});patrols.step(g,flags);
  let units=g.enemies.filter(e=>e.n19Patrol&&e.hp>0);assert.ok(units.length>0,phase);pool.sync(units,(m,e)=>assert.equal(m.form,e.form));total+=units.length;
  for(const e of units)e.hp=0;pool.sync([],()=>{});
 }
 assert.ok(total>=5);assert.equal(pool.stats().immediate,0);assert.equal(pool.stats().built,4);assert.equal(pool.stats().live,0);assert.ok(scene.attached.length<=4);
 await pool.prewarm();assert.equal(pool.stats().built,4);
});
test('actual canonical rig is not disposed and its scene graph is unchanged when reused',async()=>{
 const T=await import('../dist/vendor/three.webgpu.min.js');const {createEnemyFactory}=await import('../dist/enemies.js');
 const mat=()=>new T.MeshStandardMaterial(),glow=()=>new T.MeshBasicMaterial();const factory=createEnemyFactory({monster:mat(),monsterFace:mat(),cyan:glow(),rose:glow(),violet:glow(),pale:glow()},{detail:'low'});
 const scene=new T.Scene(),pool=createM19PatrolModelPool({scene,build:form=>factory.create(false,form==='synth',form),yieldFrame:()=>Promise.resolve()});await pool.prewarm();assert.equal(scene.children.length,0);
 let first,removed=0;const spec={id:1,form:'stalker',hp:119};pool.sync([spec],m=>{first=m;m.addEventListener('removed',()=>removed++);});
 const describe=m=>{const out=[];m.traverse(o=>out.push([o.type,o.name,o.geometry?.attributes.position?.count,o.geometry?.index?.count,o.material?.type]));return out;};
 assert.deepEqual(describe(first),describe(factory.create(false,false,'stalker')));pool.sync([],()=>{});assert.equal(first.visible,false);
 pool.sync([{...spec,id:2}],m=>assert.equal(m,first));assert.equal(removed,0);assert.equal(pool.stats().immediate,0);assert.equal(scene.children.length,1);
});
test('the existing 11 campaign entry points use the bounded preparation and the N19 loading path warms before drawing',()=>{
 const names=['ligne9','niveau4','niveau6','niveau7','niveau8','niveau9','niveau10','niveau11','niveau12','niveau14','niveau15'];
 for(const n of names){const s=readFileSync(new URL('../dist/'+n+'.js',import.meta.url),'utf8');assert.match(s,/prepare:createArrivalShaderWarmup\(renderer,scene,camera\)/,n);assert.match(s,/limit:navigator\.maxTouchPoints>1\?4:8/,n);}
 const n=readFileSync(new URL('../dist/niveau19.js',import.meta.url),'utf8');assert.ok(n.indexOf('await patrolModelPool.prewarm()')<n.indexOf("loading.set(.91,'Premier rendu')"));assert.match(n,/patrolModelBudget:patrolModelPool.stats\(\)/);
 const counts=Object.values(M19_PATROLS).flatMap(p=>['stalker','synth'].map(f=>p.units.filter(u=>u.form===f).length));assert.equal(Math.max(...counts),2);
});
