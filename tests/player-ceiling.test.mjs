import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createSceneCeilingProbe,clipAscent} from '../dist/player-ceiling.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createM02bisMobility,updateM02bisMobility} from '../dist/m02bis-mobility.js';
const close=(a,b,tol=1e-5)=>assert.ok(Math.abs(a-b)<tol,`${a} vs ${b}`);
const roof=(scene,y,x=0,z=0,w=3,d=3)=>{
 const q=new T.Mesh(new T.BoxGeometry(w,.12,d),new T.MeshStandardMaterial());q.name='Dalle solide';q.position.set(x,y+.06,z);scene.add(q);return q;
};
test('real triangles: underside, transparent glass, roof cutouts and decorative effects',()=>{
 const scene=new T.Scene(), left=roof(scene,2.4,-2,0,2.4,6),right=roof(scene,3,2,0,2.4,6);
 right.name='Verrière vitrée';right.material.transparent=true;right.material.opacity=.20;right.material.depthWrite=false;
 const fx=roof(scene,2.3);fx.name='halo de résonance';
 const probe=createSceneCeilingProbe(T,scene);
 close(probe(-2,0,2,4),2.4);close(probe(2,0,2,4),3);
 assert.equal(probe(0,0,2,4),Infinity,'gap stays open');
 left.visible=false;assert.equal(probe(-2,0,2,4),Infinity,'hidden objects cannot block');
});
test('thin rotated geometry and the earliest solid collider stop a fast double impulse',()=>{
 const scene=new T.Scene(), slab=roof(scene,2.68,0,0,3,8);slab.rotation.x=.22;
 const probe=createSceneCeilingProbe(T,scene);
 const b={x:0,z:0,y:2.43,hx:2,hz:2,height:.05};
 close(clipAscent(.4,2,{x:0,z:0,probe,obstacles:[{...b,trigger:true},b]}),.63);
 assert.ok(clipAscent(.4,2,{x:0,z:0,probe})<.88);
 assert.equal(clipAscent(0,2,{x:6,z:0,probe}),2);
 assert.equal(clipAscent(2,1.5,{x:0,z:0,probe}),1.5);
});
for(const dt of [1/120,1/60,1/15,.20])test(`shared gameplay: double jump and upward thrust hit a roof at ${dt}s, then gravity brings the player down`,()=>{
 const scene=new T.Scene();roof(scene,2.68);
 const probe=createSceneCeilingProbe(T,scene);
 const g=new ArenaGame([],()=>.5,{surfaces:()=>[],height:()=>0,routes:[],lifts:[]});g.nextWave=Infinity;g.toSpawn=0;
 Object.assign(g.player,{x:0,z:0,elevation:.34,grounded:false,verticalSpeed:6.65,airJumps:1,jetpackArmed:true,jetpackActive:true,jetpackElapsed:.06});
 g.playerCeiling=probe;
 let peak=0;for(let i=0;i<Math.ceil(1.5/dt);i++){g.settle(g.player,dt,true);peak=Math.max(g.player.elevation,peak);}
 assert.ok(peak>.60&&peak<=.863);assert.ok(g.player.grounded);assert.equal(g.player.jetpackActive,false);
});
test('rebuilt chapter two: a previously unregistered terrace hits the head but preserves the outdoor jump',()=>{
 const scene=new T.Scene();roof(scene,3.02,0,30);
 const probe=createSceneCeilingProbe(T,scene);
 const run=(x)=>{
  const p={x,y:0,z:30},m=createM02bisMobility();let peak=0;
  for(let i=0;i<100;i++){updateM02bisMobility(m,p,1/60,{jumpPressed:i===0||i===7,jump:i>=7,suit:3,ceilingProbe:probe});peak=Math.max(peak,m.elevation);}
  return peak;
 };
 assert.ok(run(0)<=1.203);assert.ok(run(8)>1.65);
});
test('coverage: campaign and refuge use the new stop, without a direct chapter 13 edit',()=>{
 const read=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');
 for(let n=1;n<=20;n++){
  if(n===13)continue;
  const name=n===1?'m01bis-play':n===2?'m02bis-play':n===5?'ligne9':'niveau'+n;
  const src=read(name+'.js');assert.match(src,/createSceneCeilingProbe\(T,scene\)/,name);
  if(n>=3)assert.match(src,/game\.playerCeiling=/,name);
 }
 assert.match(read('m01bis-play.js'),/clipAscent\(before,requested/);
 assert.match(read('m02bis-mobility.js'),/clipAscent\(before,requested/);
 assert.match(read('planque.js'),/game\.playerCeiling=createSceneCeilingProbe/);
});

test('chapter 13 authored roofs are handled by the shared runtime without changing its level files',async()=>{
 const {buildCollisions}=await import('../dist/m13-layout.js');
 const roofs=buildCollisions().filter(b=>b.kind==='toiture');
 assert.ok(roofs.length>=1);
 for(const b of roofs){
  const before=b.y-2.2,after=b.y-1.6;
  close(clipAscent(before,after,{x:b.x,z:b.z,obstacles:[b]}),b.y-1.8);
 }
});
