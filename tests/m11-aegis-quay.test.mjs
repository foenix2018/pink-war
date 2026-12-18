import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {AEGIS_RAIL_GAP,AEGIS_RAILS,FLOORS,ROUTE,INTERACTIONS,buildCollisions,createTraversal} from '../dist/m11-layout.js';
import {m11OpenRailCollision} from '../dist/m11-open-rails.js';
import {buildM11Roads} from '../dist/m11-structures.js';
import {linesFor} from '../dist/m11-story.js';
import {AEGIS_EAST} from '../dist/m11-extraction-v208-spec.js';

test('AEGIS deck edges are protected, and the actual player reaches extraction through the open ramp junction',()=>{
 const f=FLOORS.find(f=>f.id==='aegis'),rails=AEGIS_RAILS.map(([a,b])=>m11OpenRailCollision(a,b,'crest'));
 assert.equal(rails.length,5);
 assert.ok(AEGIS_RAILS.every(span=>span.every(([x,y,z])=>x>f.x1&&x<f.x2&&z>f.z1&&z<f.z2&&y===f.height)));
 const {stair}=AEGIS_EAST;
 assert.deepEqual(AEGIS_RAIL_GAP,[stair.left,stair.right]);assert.ok(AEGIS_RAIL_GAP[1]-AEGIS_RAIL_GAP[0]>5.7);
 const player={x:f.x2-1.6,z:f.z,y:f.height,elevation:f.height};
 moveInArena(player,3.8,0,.55,rails);assert.ok(player.x<f.x2-.5);
 const g=new ArenaGame(buildCollisions(),()=>.5,createTraversal());
 const [x,y,z]=ROUTE[18];Object.assign(g.player,{x,z,elevation:y,grounded:true,verticalSpeed:0});
 g.nextWave=Infinity;g.invulnerable=1e6;
 for(const [tx,ty,tz] of [...ROUTE.slice(19,22),[109,32,-64]]){
  let frames=0;
  while(Math.hypot(tx-g.player.x,tz-g.player.z)>.19&&frames++<1300){
   const dx=tx-g.player.x,dz=tz-g.player.z,yaw=Math.atan2(-dx,-dz);
   g.step(1/60,{x:0,z:-Math.min(1,Math.hypot(dx,dz)*3),yaw,moveYaw:yaw});
  }
  assert.ok(frames<1300,JSON.stringify({target:[tx,ty,tz],actual:g.player}));
  assert.ok(Math.abs(g.player.elevation-ty)<.25);
 }
 assert.equal(INTERACTIONS.at(-1).id,'extraction');
 assert.match(linesFor('extraction')[0].text,/quai AEGIS/);
});
test('anti-slip paint is confined to the outer side lanes and uses short matte strips',()=>{
 const quads=[],noop=()=>{};
 buildM11Roads({box:noop,rod:noop,sector:noop,quad:(...v)=>{if(v[4]==='nosing')quads.push(v);}});
 assert.ok(quads.length>200);
 for(const [a,b,c,d] of quads){
  const length=(u,v)=>Math.hypot(u[0]-v[0],u[2]-v[2]);
  assert.ok(Math.min(length(a,b),length(b,c))<.095);
  assert.ok([a,b,c,d].every(p=>Math.abs(p[1]-a[1])<.00001));
 }
});
test('the extraction checkpoint preserves the quay rails and completes for both characters',async()=>{
 const {createM11Mission}=await import('../dist/m11-mission.js');
 const done=INTERACTIONS.slice(0,-1).map(s=>s.id);
 for(const characterId of ['ghju','lylu']){
  const g=new ArenaGame(buildCollisions(),()=>.5,createTraversal(),characterId);
  let completions=0,replaced=null;
  const data=new Map([['pink-wars-m11-checkpoint-v1-'+characterId,JSON.stringify({version:1,stage:9,done})]]);
  const m=createM11Mission({game:g,characterId,storage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)},hooks:{setObstacles:cs=>replaced=cs,finish:()=>completions++}});
  m.start({resume:true});
  assert.equal(m.stageId,'extraction');
  for(const [a,b] of AEGIS_RAILS){
   const want=m11OpenRailCollision(a,b,'crest');
   assert.ok(replaced.some(c=>c.x===want.x&&c.z===want.z&&c.y===want.y&&c.shotParts?.length===want.shotParts.length));
  }
  Object.assign(g.player,{x:109,z:-64,elevation:32,grounded:true});
  m.update();assert.ok(m.alive('extraction')>0);
  g.enemies=[];m.update();assert.equal(m.hold.name,'extraction');
  g.time+=13;m.update();assert.ok(m.completed);assert.equal(completions,1);
 }
});
