import {automaticStage} from '../dist/campaign-zone-progression.js';
import {ArenaGame} from '../dist/game-logic.js';
import {m11TaskLamp} from '../dist/m11-lighting.js';
import {START} from '../dist/m11-layout.js';
import {walkingSurface} from '../dist/surface-steps.js';
import {existsSync} from 'node:fs';
import {FLOOR_BY_AREA,FLOOR_SURFACES,metricRampUV,rampSurface} from '../dist/m11-floor-spec.js';
import {FLOORS} from '../dist/m11-layout.js';
import {footprintContains,bodyOverlapsHeight} from '../dist/world-collision.js';
import test from 'node:test';import assert from 'node:assert/strict';
import {ROUTE,INTERACTIONS,OBJECTIVE_STATIONS,buildCollisions,createTraversal,STAGES,ENCOUNTERS} from '../dist/m11-layout.js';
import {buildM11Roads} from '../dist/m11-structures.js';
const t=createTraversal(),obs=buildCollisions();
const blocked=(x,y,z)=>obs.some(o=>!o.walkableSurface&&bodyOverlapsHeight({x,z,elevation:y,bodyHeight:1.65},o)&&footprintContains(o,x,z,.3));
test('M11 main route has a walkable surface and clear simplified collisions',()=>{assert.equal(ROUTE.length,23);for(let i=0;i<ROUTE.length-1;i++){const a=ROUTE[i],b=ROUTE[i+1];for(let k=0;k<=40;k++){const [x,y,z]=a.map((v,j)=>v+(b[j]-v)*k/40);assert.ok(t.surfaces(x,z).some(s=>Math.abs(s.height-y)<.35),'surface '+i+'/'+k);assert.equal(blocked(x,y,z),false,'collision '+i+'/'+k);}}});
test('M11 ten interactions are grounded and accessible',()=>{assert.equal(INTERACTIONS.length,10);assert.equal(STAGES.length,11);for(const p of INTERACTIONS){assert.equal(t.height(p.x,p.z,0,p.y+.3),p.y,p.id);assert.equal(blocked(p.x,p.y,p.z),false,p.id);if(p.id==='relais-a'||p.id==='relais-c'){assert.equal(ENCOUNTERS[p.id].length,0,p.id);assert.ok(ENCOUNTERS['relais-b'].length>=4,'vagues regroupées au relais B');}else assert.ok(ENCOUNTERS[p.id]?.length,p.id);}});

test('decorative ramps face upwards and keep the authored level at every visible corner',()=>{
 const quads=[],noop=()=>{};
 const sections=buildM11Roads({box:noop,rod:noop,sector:noop,quad:(...points)=>{if(FLOOR_SURFACES[points[4]])quads.push(points.slice(0,4));}});
 assert.ok(sections>0&&sections<150);
 for(const [a,b,c,d] of quads){
  const nx=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);
  assert.ok(nx>0,'the deck is visible from above on a one-sided material');
  for(const [x,y,z] of [a,b,c,d])assert.ok(t.surfaces(x,z).some(p=>Math.abs(p.height-y)<.101),'each tread or deck vertex matches traversal or the bounded tread relief');
 }
});

test('M11 physical console faces are in reach and their actual footprint blocks movement',()=>{
 assert.equal(OBJECTIVE_STATIONS.length,10);
 assert.deepEqual(OBJECTIVE_STATIONS.map(s=>s.id),INTERACTIONS.map(i=>i.id));
 assert.equal(OBJECTIVE_STATIONS.filter(s=>s.mount==='relay').length,3);
 assert.equal(OBJECTIVE_STATIONS.find(s=>s.id==='vannes').mount,'valve');
 assert.deepEqual(new Set(OBJECTIVE_STATIONS.map(s=>s.kind)), new Set(['liaison','data','isolation','hydraulic']));
 for(const station of OBJECTIVE_STATIONS){
  if(automaticStage(11,station.id))continue;
  const access=INTERACTIONS.find(i=>i.id===station.id);
  const reach=station.standOff??.92;
  const x=station.x+Math.sin(station.yaw)*reach,z=station.z+Math.cos(station.yaw)*reach;
  assert.equal(t.height(station.x,station.z,0,station.y+.01),station.y,station.id+' base');
  assert.equal(t.height(x,z,0,station.y+.01),station.y,station.id+' approach');
  assert.equal(blocked(station.x,station.y,station.z),true,station.id+' cabinet');
  assert.equal(blocked(x,station.y,z),false,station.id+' approach');
  assert.ok(Math.hypot(x-access.x,z-access.z)<access.radius,station.id+' service side is reachable');
 }
});

test('M11 every floor has a physically selected, complete local scan set',()=>{
 assert.deepEqual(FLOORS.map(f=>FLOOR_BY_AREA[f.id]),['yardConcrete','yardAsphalt','yardConcrete','hydraulicConcrete','hydraulicConcrete','landingConcrete']);
 assert.equal(rampSurface(2),'rampSteel');assert.equal(rampSurface(8),'hydraulicConcrete');assert.equal(rampSurface(18),'rampSteel');
 for(const {files,tile} of Object.values(FLOOR_SURFACES)){
  assert.equal(files.length,3);assert.ok(tile>1&&tile<4);
  for(const name of files)assert.ok(existsSync(new URL('../dist/assets/'+name,import.meta.url)),name);
 }
});
test('M11 ramp UVs follow real slope length and do not reset across strips',()=>{
 const from=[0,0,0],to=[0,3,4],repeat=2.5,offset=5;
 const [startU,startV,endU,endV,sideU,sideV]=metricRampUV([from,to,[1,1.5,2]],from,to,offset,repeat);
 assert.deepEqual([startU,startV,endU,endV,sideU,sideV],[0,2,0,4,.4,3]);
 const quads=[],noop=()=>{};
 buildM11Roads({box:noop,rod:noop,sector:noop,quad:(...args)=>quads.push(args)});
 assert.ok(quads.length>200);
 for(const [, , , ,material,uv] of quads.filter(q=>q[5])){
  assert.ok(FLOOR_SURFACES[material]);assert.equal(uv.length,8);assert.ok(uv.every(Number.isFinite));
 }
});

test('M11 footsteps match the actual material underfoot',()=>{
 for(const [x,z,surface] of [[-67,22,'tarmac'],[-79.2,39.4,'metal'],[15,-41,'concrete'],[105.2,-64.7,'concrete']]){
  assert.equal(walkingSurface({player:{x,z,elevation:t.height(x,z)},surfacesAt:t.surfaces,time:0}),surface);
 }
});

test('a standard M11 player can walk the entire authored route under real collision physics',()=>{
 const game=new ArenaGame(obs,()=>.5,t);
 game.nextWave=-1;game.configureWeaponAccess({mode:'campaign',level:11});
 Object.assign(game.player,{x:START.x,z:START.z,elevation:START.y,grounded:true,verticalSpeed:0});
 for(const [x,y,z] of ROUTE.slice(1)){
  let reached=false;
  for(let f=0;f<1200;f++){
   const dx=x-game.player.x,dz=z-game.player.z,dist=Math.hypot(dx,dz);
   if(dist<.24&&Math.abs(game.player.elevation-y)<.24){reached=true;break;}
   const yaw=Math.atan2(-dx,-dz);
   game.step(1/60,{x:0,z:-Math.min(1,dist*2.7),yaw,moveYaw:yaw});
  }
  assert.ok(reached,JSON.stringify({target:[x,y,z],actual:[game.player.x,game.player.elevation,game.player.z]}));
 }
});
test('M11 warm civic light and neutral task light stay attached to their physical lamps',()=>{
 const civic=m11TaskLamp(-65,7,8,false),dam=m11TaskLamp(25,-53,25,true);
 assert.deepEqual(civic.position,[-65,12.43,7.82]);
 assert.notEqual(civic.colour,dam.colour);
 assert.ok(dam.range<12&&civic.range<12);
});

test('both dam stair flights use human tread proportions; exposed flat links have side rails',async()=>{
 const {BRIDGE_RAILS,AEGIS_RAILS,m11FlightTreads}=await import('../dist/m11-layout.js');
 for(const i of [7,9]){
  const [a,b]=ROUTE.slice(i,i+2),run=Math.hypot(b[0]-a[0],b[2]-a[2]),n=m11FlightTreads(a,b);
  assert.ok(n>25);
  assert.ok(run/n>=.29&&run/n<=.51,'physical tread depth');
  assert.ok(Math.abs(b[1]-a[1])/n>=.14&&Math.abs(b[1]-a[1])/n<=.17,'human riser');
 }
 const landings=[...BRIDGE_RAILS,...AEGIS_RAILS].filter(([a,b])=>Math.abs(a[1]-b[1])<1e-6);
 for(const y of [8,12,25,32])assert.ok(landings.some(([a])=>Math.abs(y-a[1])<.001),'guard an exposed landing at '+y);
});

test('the rebuilt barrage flights and exit landing can be descended without jumping',()=>{
 const g=new ArenaGame(obs,()=>.5,t);g.nextWave=-1;
 for(const route of [ROUTE.slice(7,12),ROUTE.slice(17,23)]){
  const [x,y,z]=route.at(-1);
  Object.assign(g.player,{x,z,elevation:y,grounded:true,verticalSpeed:0});
  for(const [tx,ty,tz] of route.slice(0,-1).reverse()){
   let f=0;
   for(;f<1200;f++){
    const dx=tx-g.player.x,dz=tz-g.player.z,dist=Math.hypot(dx,dz);
    if(dist<.20&&Math.abs(g.player.elevation-ty)<.22)break;
    const yaw=Math.atan2(-dx,-dz);
    g.step(1/60,{x:0,z:-Math.min(1,dist*3),yaw,moveYaw:yaw});
    assert.ok(g.player.elevation>=ty-.45,'no fall below the intended landing');
   }
   assert.ok(f<1200,JSON.stringify({target:[tx,ty,tz],actual:[g.player.x,g.player.elevation,g.player.z]}));
  }
 }
});
