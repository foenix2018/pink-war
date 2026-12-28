import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createRDAirlock,isRDAirlockControl} from '../dist/aegis-rd-airlock.js';
import {RD_AIRLOCK_STATIONS,RD_AIRLOCK_DOORS,RD_COLLIDERS,RD_STATIONS,rdPoint} from '../dist/aegis-rd-layout.js';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {createRefugeTraversal,extendRefugeLayout,REFUGE_STATIONS} from '../dist/aegis-refuge-layout.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
const nodes=()=>Object.fromEntries(['A_L','A_R','B_L','B_R'].map(x=>['RD_Door_'+x,{position:{x:0}}]));
const make=()=>{const n=nodes();return {n,s:createRDAirlock(n)};};
const land=(x,z)=>({...rdPoint(x,z),grounded:true,verticalSpeed:0,worldCanWalk:createRefugeTraversal().canWalk,worldBounds:createRefugeTraversal().bounds});
const tick=(s,time,p)=>{for(let n=0;n<Math.ceil(time/.02);n++){s.tick(.02,p);const v=s.snapshot();assert.ok(v.a.open<.00001||v.b.open<.00001,'Never open both airlock doors');}};
test('four native controls at both door faces, GLB nodes mandatory, interlocked panels open and close',()=>{
 assert.equal(RD_AIRLOCK_STATIONS.length,4);for(const d of RD_AIRLOCK_DOORS)assert.equal(RD_AIRLOCK_STATIONS.filter(s=>s.rdDoor===d.id).length,2);
 assert.throws(()=>createRDAirlock({}),/vantail/);
 const {n,s}=make();assert.equal(s.snapshot().a.open,0);assert.equal(s.snapshot().b.open,0);
 assert.equal(s.control('rd-sas-a-avant'),true);tick(s,1.3,land(0,0));assert.equal(s.snapshot().a.open,1);
 assert.equal(n.RD_Door_A_L.position.x,-1.94);assert.equal(n.RD_Door_A_R.position.x,1.94);
 assert.equal(s.control('rd-sas-b-avant'),true);tick(s,.4,land(0,5));assert.equal(s.snapshot().b.open,0);tick(s,2.1,land(0,5));assert.equal(s.snapshot().a.open,0);assert.equal(s.snapshot().b.open,1);
 assert.equal(s.control('rd-sas-b-apres'),true);tick(s,1.3,land(0,10));assert.equal(s.snapshot().b.open,0);
});
test('a closing door cannot pinch the player and interlock waits until threshold clears',()=>{
 const {s}=make();s.request('a');tick(s,1.2,land(0,0));s.request('b');tick(s,2,land(0,2.4));
 assert.equal(s.snapshot().a.open,1);assert.equal(s.snapshot().b.open,0);assert.equal(s.snapshot().pending,'b');
 tick(s,2.2,land(0,4));assert.equal(s.snapshot().a.open,0);assert.equal(s.snapshot().b.open,1);
});
test('actual ArenaGame obstacle references block when closed and permit physical movement through each sequential gate, both directions',()=>{
 const {s}=make(),t=createRefugeTraversal(),game=new ArenaGame([...RD_COLLIDERS,...s.colliders],()=>.5,t,'ghju');
 const P=game.player;const walk=(target)=>{for(let k=0;k<200;k++){const dx=target.x-P.x,dz=target.z-P.z,d=Math.hypot(dx,dz);if(d<.02)break;const l=Math.min(.09,d);moveInArena(P,dx*l/d,dz*l/d,.55,game.obstacles);}};
 Object.assign(P,land(0,.5));walk(land(0,4));assert.ok(P.x<rdPoint(0,2.4).x-.5);
 s.control('rd-sas-a-avant');tick(s,1.2,P);walk(land(0,5));assert.ok(Math.abs(P.x-rdPoint(0,5).x)<.05);
 walk(land(0,10));assert.ok(P.x<rdPoint(0,7.6).x-.5);
 s.control('rd-sas-b-avant');tick(s,2.3,P);walk(land(0,10));assert.ok(Math.abs(P.x-rdPoint(0,10).x)<.05);
 walk(land(0,5));assert.ok(Math.abs(P.x-rdPoint(0,5).x)<.05);s.control('rd-sas-a-apres');tick(s,2.3,P);walk(land(0,.5));assert.ok(Math.abs(P.x-rdPoint(0,.5).x)<.05);
});
test('assisted route stops at locked gates and only explicit controls open them, both directions',()=>{
 const {s}=make(),t=createRefugeTraversal(),P=land(0,.5),obs=[...RD_COLLIDERS,...s.colliders];
 for(const [target,controls] of [[land(0,11),['rd-sas-a-avant','rd-sas-b-avant']],[land(0,.5),['rd-sas-b-apres','rd-sas-a-apres']]]){
  let issued=0;
  for(let k=0;k<2000;k++){
   const dx=target.x-P.x;if(Math.abs(dx)<.02)break;
   const locked=s.blockingDoor(P,target);
   if(locked){
    const original=s.snapshot();for(let n=0;n<40;n++){s.blockingDoor(P,target);tick(s,.02,P);}
    assert.deepEqual(s.snapshot(),original,'route guidance must never operate a gate');
    // A gate left open on the previous trip needs no command on return.
    while(issued<controls.length&&isRDAirlockControl(controls[issued]).rdDoor!==locked)issued++;
    assert.ok(issued<controls.length);assert.equal(s.control(controls[issued++]),true);tick(s,2.1,P);
   }
   tick(s,.02,P);moveInArena(P,Math.sign(dx)*Math.min(.03,Math.abs(dx)),0,.55,obs);
  }
  assert.ok(Math.abs(P.x-target.x)<.05,JSON.stringify(P));
 }
 const l=extendRefugeLayout({stations:[],rooms:[],doors:[],colliders:[]}),nav=createHideoutNavigation(l),from=REFUGE_STATIONS.find(r=>r.id==='cour');
 for(const station of RD_STATIONS){assert.ok(nav.free(station.x,station.z,station.y));assert.ok(nav.path(from,station)?.length);}
});
test('closed gate remains uncrossable under repeated jumps, including double jump',()=>{
 const {s}=make(),t=createRefugeTraversal();
 for(const hero of ['ghju','lylu']){
  const g=new ArenaGame([...RD_COLLIDERS,...s.colliders],()=>.5,t,hero);g.inHideout=true;g.nextWave=Infinity;g.toSpawn=0;
  Object.assign(g.player,land(0,.5),{doubleJumpEnabled:true,jetpackEnabled:false});
  for(let i=0;i<180;i++){
   const jump=i===0||i===8||i===40||i===48||i===80||i===88||i===120||i===128;
   g.step(.025,{x:0,z:-1,yaw:-Math.PI/2,moveYaw:-Math.PI/2,sprint:true,jump,jumpPressed:jump});
   assert.ok(g.player.x<rdPoint(0,2.4).x-.2,JSON.stringify({hero,i,x:g.player.x,elevation:g.player.elevation}));
  }
 }
});
test('real Blender leaf names and physical closed aperture extents match dynamic bodies',()=>{
 const b=gunzipSync(readFileSync(new URL('../dist/assets/aegis-rd/aile-rd.glb.gz',import.meta.url)));
 const j=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12))),A=j.accessors,{s}=make();
 for(const d of RD_AIRLOCK_DOORS)for(const side of ['L','R']){
  const name='RD_Door_'+d.id.toUpperCase()+'_'+side,n=j.nodes.find(q=>q.name===name);assert.ok(n);
  const a=j.meshes[n.mesh].primitives.map(p=>A[p.attributes.POSITION]);
  const min=[0,1,2].map(k=>Math.min(...a.map(q=>q.min[k]))),max=[0,1,2].map(k=>Math.max(...a.map(q=>q.max[k])));
  const c=s.colliders.find(o=>o.id===name);
  assert.ok(Math.abs(min[0]-(side==='L'?-1.9:0))<.01);assert.ok(Math.abs(max[0]-(side==='L'?0:1.9))<.01);
  assert.ok(Math.abs(min[1])<.01&&Math.abs(max[1]-3.35)<.01);
  assert.ok(min[2]>=d.z-c.hx-.001&&max[2]<=d.z+c.hx+.001);
 }
 assert.ok(j.nodes.find(n=>n.name==='RD_Indicator_A'));assert.ok(j.nodes.find(n=>n.name==='RD_Indicator_B'));
});
