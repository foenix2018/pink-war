import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.core.min.js';
import {ARCHIVE_MESHES} from '../dist/m21-archive-blender.js';
import {ARCHIVE_DESK,ARCHIVE_SCREEN,archiveDiagnosticFace} from '../dist/m21-archive-decor.js';
import {buildSablesHub} from '../dist/m21-hub.js';

test('Blender meshes stay on the original working surface and clear the interactive screen',()=>{
 const box=new T.Box3(),vec=new T.Vector3();
 for(const [name,data] of Object.entries(ARCHIVE_MESHES)){
  assert.ok(data.p.every(Number.isFinite));
  assert.ok(data.i.every(i=>i>=0&&i<data.p.length/3));
  assert.equal(data.i.length%3,0);
  for(let i=0;i<data.p.length;i+=3){
   const [x,y,z]=data.p.slice(i,i+3);box.expandByPoint(vec.set(x,y,z+ARCHIVE_DESK.z));
   if(Math.abs(x)<ARCHIVE_SCREEN.w/2&&y>ARCHIVE_SCREEN.y-ARCHIVE_SCREEN.h/2&&y<ARCHIVE_SCREEN.y+ARCHIVE_SCREEN.h/2)
     assert.ok(vec.z>ARCHIVE_SCREEN.z,name);
  }
 }
 assert.ok(box.min.x>-1.25&&box.max.x<1.25&&box.min.z>ARCHIVE_DESK.clearZ&&box.max.z<69.99);
 assert.ok(box.max.y>2.2&&box.max.y<2.3);
});
test('rack diagnostics use single correctly facing planes and keep their power interlock',()=>{
 const geom=archiveDiagnosticFace(T);
 assert.equal(geom.index.count/3,2);
 assert.ok(geom.attributes.normal.getZ(0)<-.9999);
 for(const low of [true,false]){
  const hub=buildSablesHub(T,new T.Scene(),{low});
  const displays=[];
  hub.group.traverse(o=>{if(o.isInstancedMesh&&o.geometry.type==='PlaneGeometry')displays.push(o);});
  assert.equal(displays.reduce((sum,o)=>sum+o.count,0),48);
  assert.equal(displays.reduce((sum,o)=>sum+o.count*o.geometry.index.count/3,0),96);
  assert.ok(displays.every(o=>!o.visible));
  hub.setPower(true);hub.setRelay(true);assert.ok(displays.every(o=>!o.visible));
  hub.setArchive(true);assert.ok(displays.every(o=>o.visible));
  hub.setRelay(false);assert.ok(displays.every(o=>!o.visible));
  assert.ok(hub.solids.some(o=>o.x===0&&o.z===ARCHIVE_DESK.z&&o.hx===ARCHIVE_DESK.w/2&&o.hz===ARCHIVE_DESK.d/2));
 }
});

test('the archive shows a single fictional layout only after the register is copied',()=>{
 const hub=buildSablesHub(T,new T.Scene(),{low:true});
 const layout=hub.group.getObjectByName('Archive · tracé du réseau');
 assert.ok(layout.isLineSegments);
 assert.ok(layout.geometry.attributes.position.count<180);
 assert.equal(layout.visible,false);
 hub.setPower(true);hub.setRelay(true);hub.setArchive(true);assert.equal(layout.visible,true);
 hub.animate(3);assert.ok(Math.abs(layout.rotation.y)<.2);
 hub.setArchive(false);assert.equal(layout.visible,false);
});

test('the real walk controller can enter the archives, approach the terminal and cannot enter the desk',async()=>{
 const {ArenaGame}=await import('../dist/game-logic.js');
 const hub=buildSablesHub(T,new T.Scene(),{low:true});
 const bounds={minX:-24,maxX:24,minZ:32,maxZ:72};
 const game=new ArenaGame([],()=>.44,{bounds,routes:[],lifts:[],
  canWalk:(x,z,r,e)=>hub.canWalk(x,z,e),
  height:(x,z,t,max)=>hub.floorAt(x,z,0,Number.isFinite(max)?max-.30:Infinity),
  surfaces:(x,z)=>hub.heights(x,z).map((height,i)=>({height,id:String(i)})),
  routeForSurface:()=>null,maxMoveStep:.32});
 const physics=()=>game.replaceObstacles([...hub.solids,...hub.doorColliders()].map(o=>({...o,y:o.baseY||0})));
 const p=game.player;Object.assign(p,{x:0,z:58.7,worldBounds:bounds,elevation:0,grounded:true,verticalSpeed:0});
 game.toSpawn=0;game.spawned=0;game.nextWave=Infinity;
 const walk=n=>{for(let i=0;i<n;i++)game.step(1/60,{x:0,z:-1,yaw:Math.PI,moveYaw:Math.PI});};
 physics();walk(96);assert.ok(p.z<61);
 hub.setDoor('archive',true,true);physics();walk(230);
 assert.ok(p.z>67.4&&p.z<ARCHIVE_DESK.clearZ&&Math.abs(p.elevation)<.16,JSON.stringify({x:p.x,z:p.z,y:p.elevation,grounded:p.grounded}));
});
