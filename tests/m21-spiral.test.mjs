import {test} from 'node:test';
import assert from 'node:assert/strict';
import {M21_LEVELS,M21_TOP_DOOR,SPIRAL,m21SpiralPoint,m21SpiralHeights,m21SpiralFloor,m21SpiralRoof,m21SpiralFootprint,M21_SPIRAL_EXIT_PATH} from '../dist/m21-spiral.js';
import {M21_UPPER_CAVE_START,M21_UPPER_CAVE_EXIT,m21UpperCaveFloor,M21_UPPER_CAVE_ROUTE} from '../dist/m21-upper-cave.js';
test('exactly five levels from grade, with clearance between overlapping spiral sections',()=>{
 assert.deepEqual(M21_LEVELS,[0,3.65,7.3,10.95,14.6]);
 assert.equal(M21_TOP_DOOR.baseY,M21_LEVELS[4]);
 assert.ok(SPIRAL.roof-M21_TOP_DOOR.baseY>4);
 let prev=SPIRAL.base;
 for(let i=0;i<1080;i++){
  const p=m21SpiralPoint(i/360);
  assert.ok(p.y>=prev-1e-8&&p.y-prev<.02);
  assert.ok(Math.abs(m21SpiralFloor(p.x,p.z,prev)-p.y)<.13);
  assert.ok(m21SpiralRoof(p.x,p.z,p.y)>p.y+2.7);
  prev=p.y;
 }
 const p=m21SpiralPoint(.07);
 const h=m21SpiralHeights(p.x,p.z);
 assert.ok(h.at(-1)-h[0]>3.5);
 assert.equal(m21SpiralFloor(p.x,p.z,0),0);
});
test('top access is continuous to the cave entrance and exit without dropping through the lower archives',()=>{
 const y=M21_LEVELS[4],p=M21_UPPER_CAVE_START;
 assert.equal(y,p.y);
 assert.equal(m21UpperCaveFloor(p.x,p.z),y);
 for(const [x,z] of M21_SPIRAL_EXIT_PATH.slice(0,-1))assert.equal(m21SpiralFloor(x,z,y),y);
 for(const r of M21_UPPER_CAVE_ROUTE)assert.ok(m21UpperCaveFloor(r[1],r[0])>11.5);
 const e=M21_UPPER_CAVE_EXIT;
 assert.ok(Math.abs(m21UpperCaveFloor(e.x,e.z)-e.y)<.002);
});
test('allocation-free floor selection agrees with enumerated levels on every authored tier',()=>{
 for(let z=32;z<63;z+=.53)for(let x=-13.6;x<13.7;x+=.57)
  for(const max of [.3,3.55,4,6.1,7.3,9.7,10.96,12.41,14.6,Infinity]){
   const all=m21SpiralHeights(x,z).filter(h=>h<=max+.53);
   assert.equal(m21SpiralFloor(x,z,max),Math.max(0,...all));
  }
});

test('upper deck hugs the enclosure and does not occupy the free core',()=>{
 for(let i=0;i<300;i++){
  const p=m21SpiralPoint(3*i/299),wall=Math.min(14-Math.abs(p.x),p.z-32,61-p.z);
  assert.ok(wall>1.3&&wall<3.6,{p,wall});
 }
 for(const x of [-8,-4,0,4,8])for(const z of [38,42,46,50,54])assert.equal(m21SpiralHeights(x,z).length,0);
});

test('actual walking integrator crosses all perimeter bends without collision stalls',async()=>{
 const T=await import('../dist/vendor/three.webgpu.min.js');
 const {ArenaGame}=await import('../dist/game-logic.js');
 const {buildSablesHub}=await import('../dist/m21-hub.js');
 const {M21_SPIRAL_WAYPOINTS}=await import('../dist/m21-spiral.js');
 const world=new T.Scene(),g=buildSablesHub(T,world,{low:true});
 const {buildM21UpperCave}=await import('../dist/m21-upper-cave.js');
 const cave=buildM21UpperCave(T,world,{low:true});
 g.setDoor('service',true,true);g.setDoor('egress',true,true);
 const bounds={minX:-24,maxX:24,minZ:-3,maxZ:89};
 const game=new ArenaGame([],()=>.44,{bounds,routes:[],lifts:[],
  canWalk:(x,z,r,e)=>g.canWalk(x,z,e,m21UpperCaveFloor),
  height:(x,z,time=0,max=Infinity)=>{const a=g.floorAt(x,z,0,Number.isFinite(max)?max-.30:Infinity);const b=m21UpperCaveFloor(x,z);return b!=null&&b<=max+.23?Math.max(a,b):a;},
  surfaces:(x,z)=>g.heights(x,z).map((height,i)=>({height,id:String(i)})),
  routeForSurface:()=>null,maxMoveStep:.32});
 game.replaceObstacles([...g.solids,...cave.solids,...g.doorColliders()].map(o=>o.baseY===undefined?o:{...o,y:o.baseY}));
 const p=game.player;Object.assign(p,{x:-11,z:34.43,worldBounds:bounds,elevation:0,grounded:true,verticalSpeed:0});
 game.toSpawn=0;game.spawned=0;game.nextWave=Infinity;game.invulnerable=1e6;
 const turns=[...new Set([0,...M21_SPIRAL_WAYPOINTS.map(p=>p.u),...Array.from({length:36},(_,i)=>(i+1)/12)])].sort((a,b)=>a-b);
 const route=[{x:-11,z:51.25,y:3.65},{x:-11,z:52.64,y:3.65},{x:-12.38,z:52.64,y:3.65},...turns.map(t=>m21SpiralPoint(t))];
 route.push(...M21_SPIRAL_EXIT_PATH.slice(0,-1).map(([x,z])=>({x,z,y:14.6})));
 for(const t of route){
  let frames=0;
  while(Math.hypot(p.x-t.x,p.z-t.z)>.105&&frames++<850){
   const yaw=Math.atan2(p.x-t.x,p.z-t.z);game.step(1/60,{x:0,z:-1,yaw,moveYaw:yaw});
   assert.ok(p.grounded&&Number.isFinite(p.elevation));
  }
  assert.ok(Math.hypot(p.x-t.x,p.z-t.z)<.16&&Math.abs(t.y-p.elevation)<.45,JSON.stringify({t,x:p.x,z:p.z,y:p.elevation}));
 }
 assert.ok(Math.abs(p.elevation-14.6)<.08);
 assert.ok(g.stats.spiral.railCount<125);
 // Grounded players can lean to the rail, but do not walk through it at the exit deck.
 for(let i=0;i<95;i++)game.step(1/60,{x:0,z:-1,yaw:-Math.PI/2,moveYaw:-Math.PI/2});
 assert.ok(p.x<=1.56&&p.x>.8&&Math.abs(p.elevation-14.6)<.08,JSON.stringify({x:p.x,z:p.z,y:p.elevation}));
 // On the same player state, enter through the top gate and reach the cave exit.
 for(const t of [...M21_UPPER_CAVE_ROUTE.slice(0,-1).map(([z,x,y])=>({x,z,y})),M21_UPPER_CAVE_EXIT]){
   let frames=0;
   while(Math.hypot(p.x-t.x,p.z-t.z)>.105&&frames++<350){
    const yaw=Math.atan2(p.x-t.x,p.z-t.z);game.step(1/60,{x:0,z:-1,yaw,moveYaw:yaw});
    assert.ok(p.grounded);
   }
   assert.ok(Math.hypot(p.x-t.x,p.z-t.z)<.16&&Math.abs(t.y-p.elevation)<.2,JSON.stringify({t,x:p.x,z:p.z,y:p.elevation}));
 }

});


test('north and south straights are really 2.30 m wide, never zero-width in the render',()=>{
 let faces=0;
 for(const [a,b,c,d] of m21SpiralFootprint()){
  const dx=c.x-b.x,dz=c.z-b.z;
  if(Math.abs(dx)<.1||Math.abs(dz)>.009||Math.abs(a.x-b.x)>.015)continue;
  assert.ok(Math.abs(Math.abs(a.z-b.z)-2.3)<1e-6);
  for(const x of [.15,.50,.85])for(const z of [.08,.5,.92]){
   const y=a.y+(d.y-a.y)*x;
   const X=a.x+(d.x-a.x)*x,Z=a.z+(b.z-a.z)*z;
   assert.ok(Math.abs(m21SpiralFloor(X,Z,y)-y)<.02);
  }
  faces++;
 }
 assert.ok(faces>=35);
});
test('grounded motion cannot cross a missing slab or step onto a different lap',async()=>{
 const {m21HubCanWalk}=await import('../dist/m21-hub.js');
 const p=m21SpiralPoint(.38);
 assert.ok(m21HubCanWalk(p.x,p.z,{...p,grounded:true,elevation:p.y}));
 assert.equal(m21HubCanWalk(0,46,{...p,grounded:true,elevation:p.y}),false);
 assert.equal(m21HubCanWalk(0,46,{...p,grounded:false,elevation:p.y}),true);
});
