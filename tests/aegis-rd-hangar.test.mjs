import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createRDHangar} from '../dist/aegis-rd-hangar.js';
import {RD_HANGAR,RD_HANGAR_OUTER,RD_HANGAR_STATIONS,RD_COLLIDERS,rdPoint,RD_ORIGIN} from '../dist/aegis-rd-layout.js';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {createRefugeTraversal,extendRefugeLayout} from '../dist/aegis-refuge-layout.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
const land=(x,z)=>({...rdPoint(x,z),grounded:true,verticalSpeed:0,worldCanWalk:createRefugeTraversal().canWalk,worldBounds:createRefugeTraversal().bounds});
const make=()=>{let node={position:{y:.23}};return {node,door:createRDHangar(node,{position:{y:0}})};};
const tick=(s,time,p)=>{for(let n=0;n<Math.ceil(time/.02);n++)s.tick(.02,p);};
test('physical controls from both sides, visual rise equals dynamic obstacle rise',()=>{
 assert.throws(()=>createRDHangar(null),/absente/);
 const {door,node}=make(),box=door.colliders[0];assert.equal(RD_HANGAR_STATIONS.length,2);
 assert.equal(door.control('unrelated'),false);
 assert.equal(door.control('rd-hangar-avant'),true);
 tick(door,.9,land(0,52));assert.ok(door.snapshot().open>.4&&door.snapshot().open<.6);
 assert.ok(Math.abs((node.position.y-.23)-(box.y-RD_ORIGIN.y))<1e-8);
 tick(door,1.2,land(0,52));assert.equal(door.snapshot().open,1);
 assert.equal(door.control('rd-hangar-apres'),true);
 tick(door,2,land(0,55));assert.equal(door.snapshot().open,1,'no pinch when anyone stands in doorway');
 tick(door,2,land(0,58));assert.equal(door.snapshot().open,0);
 assert.equal(node.position.y,.23);assert.equal(box.y,RD_ORIGIN.y);
 assert.ok(door.blockingDoor(land(0,54),land(0,56)));
 assert.equal(door.snapshot().requested,0,'guided movement must never operate gate');
});
test('both controls reachable on same floor, all electrical machinery and workbench bounds solid',()=>{
 const l=extendRefugeLayout({stations:[],rooms:[],doors:[],colliders:[]}),nav=createHideoutNavigation(l);
 for(const s of RD_HANGAR_STATIONS){assert.ok(nav.inRoom(s,'rd-grotte'));const p=rdPoint(2,s.rdSide<0?53.9:56.1);assert.ok(nav.free(p.x,p.z,p.y));assert.ok(Math.hypot(s.x-p.x,s.z-p.z)<s.radius);}
 for(const c of RD_COLLIDERS.filter(b=>/rd-equipment|rd-workbench|rd-power-rail/.test(b.kind+' '+b.id)))assert.equal(nav.free(c.x,c.z,c.y),false,c.id);
 assert.ok(nav.clear(land(0,20.6),land(0,59)));
});
test('actual ArenaGame bodies stop closed gate both ways and open inner gate reaches expanded sas but stops at closed outer gate',()=>{
 const {door}=make(),tr=createRefugeTraversal(),game=new ArenaGame([...RD_COLLIDERS,...door.colliders],()=>.5,tr,'ghju'),p=game.player;
 const walk=(target)=>{for(let i=0;i<250;i++){let dx=target.x-p.x,dz=target.z-p.z,d=Math.hypot(dx,dz);if(d<.02)break;const l=Math.min(.09,d);moveInArena(p,dx*l/d,dz*l/d,.55,game.obstacles);}};
 Object.assign(p,land(0,52));walk(land(0,58));assert.ok(p.x<rdPoint(0,55).x-.5,p.x);
 door.control('rd-hangar-avant');tick(door,2,p);walk(land(0,58));assert.ok(Math.abs(p.x-rdPoint(0,58).x)<.05,p.x);
 walk(land(0,64));assert.ok(Math.abs(p.x-rdPoint(0,64).x)<.05,p.x);walk(land(0,74.05));assert.ok(p.x<rdPoint(0,RD_HANGAR_OUTER.z).x-.5,p.x);walk(land(0,58));
 door.control('rd-hangar-apres');tick(door,2,p);walk(land(0,52));assert.ok(p.x>rdPoint(0,55).x+.5,p.x);
 door.control('rd-hangar-apres');tick(door,2,p);walk(land(0,52));assert.ok(Math.abs(p.x-rdPoint(0,52).x)<.05,p.x);
});
test('closed gate and header prevent double jump over the barrier',()=>{
 const {door}=make(),tr=createRefugeTraversal();
 for(const hero of ['ghju','lylu']){
  const g=new ArenaGame([...RD_COLLIDERS,...door.colliders],()=>.5,tr,hero);g.inHideout=true;g.nextWave=Infinity;g.toSpawn=0;
  Object.assign(g.player,land(0,52),{doubleJumpEnabled:true,jetpackEnabled:false});
  for(let i=0;i<180;i++){
   const jump=i===0||i===8||i===40||i===48||i===80||i===88;
   g.step(.025,{x:0,z:-1,yaw:-Math.PI/2,moveYaw:-Math.PI/2,sprint:true,jump,jumpPressed:jump});
   assert.ok(g.player.x<rdPoint(0,55).x-.2,JSON.stringify({hero,i,x:g.player.x,elevation:g.player.elevation}));
  }
 }
});
test('authored Blender gate closed extent accords with collider, gate open remains overhead',()=>{
 const glb=gunzipSync(readFileSync(new URL('../dist/assets/aegis-rd/aile-rd.glb.gz',import.meta.url))),j=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12))),A=j.accessors;
 const n=j.nodes.find(q=>q.name==='RD_Hangar_Gate');assert.ok(n);
 const a=j.meshes[n.mesh].primitives.map(p=>A[p.attributes.POSITION]),min=[0,1,2].map(k=>Math.min(...a.map(q=>q.min[k]))),max=[0,1,2].map(k=>Math.max(...a.map(q=>q.max[k])));
 const delta=n.translation||[0,0,0];assert.ok(Math.abs(min[0]+delta[0]-RD_HANGAR.x+RD_HANGAR.width/2)<.07,JSON.stringify({min,delta}));assert.ok(Math.abs(max[0]+delta[0]-RD_HANGAR.x-RD_HANGAR.width/2)<.07,JSON.stringify({max,delta}));
 assert.ok(Math.abs(min[1]+delta[1])<.07);assert.ok(Math.abs(max[1]+delta[1]-RD_HANGAR.height)<.07);
 assert.ok(min[2]+delta[2]>=RD_HANGAR.z-RD_HANGAR.depth/2-.07&&max[2]+delta[2]<=RD_HANGAR.z+RD_HANGAR.depth/2+.07);
 assert.ok(min[1]+delta[1]+RD_HANGAR.travel>RD_HANGAR.height);
});
test('Goeland original geometry is fully seated in the extended bay, out of the corridor and server rack',()=>{
 const glb=gunzipSync(readFileSync(new URL('../dist/assets/aegis-rd/aile-rd.glb.gz',import.meta.url))),j=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12))),A=j.accessors;
 const ns=j.nodes.filter(n=>n.name?.includes('GOÉLAND')&&n.mesh!==undefined);assert.equal(ns.length,11);
 const p=ns.flatMap(n=>j.meshes[n.mesh].primitives.map(p=>A[p.attributes.POSITION]));
 const lo=[0,1,2].map(k=>Math.min(...p.map(v=>v.min[k]))),hi=[0,1,2].map(k=>Math.max(...p.map(v=>v.max[k])));
 assert.ok(Math.abs((lo[0]+hi[0])/2+9.05)<.02 && Math.abs((lo[2]+hi[2])/2-48.4)<.02,JSON.stringify({lo,hi}));
 assert.ok(hi[0]<-4.28&&lo[2]>43.8&&hi[2]<53.05&&lo[1]>.34&&hi[1]<2.7);
 assert.ok(Math.abs(hi[0]-lo[0]-9.52)<.02&&Math.abs(hi[2]-lo[2]-9.09)<.02&&Math.abs(hi[1]-lo[1]-2.34)<.02);
});

// The two actual parked vehicles are collidable: their physical access points
// are beside their true meshes, not inside a static vehicle or its bench.
import {hangarColliders} from '../dist/goeland-hangar.js';
import {installT01} from '../dist/aegis-t01.js';
import {HANGAR_ACCESS,HANGAR_OUTER_ACCESS,HANGAR_FOOT} from '../dist/aegis-hangar-passage.js';
test('new sas deck and actual vehicle access points remain reachable with installed vehicle colliders',()=>{const l=extendRefugeLayout({stations:[],rooms:[],doors:[],colliders:[]}),tr=createRefugeTraversal();l.colliders=l.colliders.filter(c=>c.id!=='rd-hangar-cradle').concat(hangarColliders());installT01(l);const nav=createHideoutNavigation(l);for(const s of [...HANGAR_ACCESS,HANGAR_OUTER_ACCESS,HANGAR_FOOT]){assert.ok(nav.free(s.x,s.z,s.y??s.elevation),s.id||'foot return');assert.ok(tr.canWalk(s.x,s.z,.27,s),s.id||'foot return');}const b=rdPoint(-.35,74.3);assert.equal(tr.canWalk(b.x,b.z,.27,b),false);});
