import {automaticStage} from '../dist/campaign-zone-progression.js';
import {ArenaGame} from '../dist/game-logic.js';
import {existsSync} from 'node:fs';
import {LAB_FLOOR_BY_AREA,baseM13Material,partitionM13Floors} from '../dist/m13-floor-spec.js';
import {walkingSurface} from '../dist/surface-steps.js';
import test from 'node:test';import assert from 'node:assert/strict';import * as L from '../dist/m13-layout.js';
const cols=L.buildCollisions(),height=L.createTraversal().height;
const clear=(x,z)=>{assert.ok(L.inside(x,z));const y=height(x,z);assert.ok(y>-60);assert.equal(cols.filter(c=>!c.walkableSurface&&Math.abs(x-c.x)<c.hx+.38&&Math.abs(z-c.z)<c.hz+.38&&y>=c.y-.3&&y<c.y+c.height).length,0);};
test('M13 all 22 objectives, route samples, supplies, enemy and reinforcement spawns are clear',()=>{assert.equal(L.INTERACTIONS.length,22);for(const g of L.GUIDES)for(let i=1;i<g.length;i++){const a=g[i-1],b=g[i];for(let k=0;k<=100;k++)clear(a.x+(b.x-a.x)*k/100,a.z+(b.z-a.z)*k/100);}for(const p of [...L.INTERACTIONS,...L.SUPPLIES,...Object.values(L.ENCOUNTERS).flat(),...Object.values(L.REINFORCEMENTS).flat()])clear(p.x,p.z);});
test('M13 ramp heights and rail coverage',()=>{for(const r of L.RAMPS){const z=(r.z1+r.z2)/2,x=(r.x1+r.x2)/2;assert.ok(Math.abs(height(x,z)-(r.y0+r.y1)/2)<.01);}assert.equal(cols.filter(c=>c.kind==='rail').length,L.RAILS.length);});

test('M13 material partition covers the exact playable main deck without overlap',()=>{
 const {cells,originalCells}=partitionM13Floors(L.FLOORS,L.BRIDGES);
 assert.ok(cells.length<originalCells);
 assert.equal(new Set(cells.map(c=>c.material)).size,5);
 const xs=[...new Set(L.DECKS.flatMap(f=>[f.x1,f.x2]))].sort((a,b)=>a-b);
 const zs=[...new Set(L.DECKS.flatMap(f=>[f.z1,f.z2]))].sort((a,b)=>a-b);
 let area=0;
 for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
  const x=(xs[i]+xs[i-1])/2,z=(zs[j]+zs[j-1])/2,material=baseM13Material(L.FLOORS,L.BRIDGES,x,z);
  const c=cells.filter(c=>x>c.x1&&x<c.x2&&z>c.z1&&z<c.z2);
  assert.equal(c.length,material?1:0,[x,z]);if(material){assert.equal(c[0].material,material);area+=(xs[i]-xs[i-1])*(zs[j]-zs[j-1]);}
 }
 assert.equal(cells.reduce((a,c)=>a+(c.x2-c.x1)*(c.z2-c.z1),0),area);
 for(const f of [...L.FLOORS,...L.ANNEXES])assert.ok(LAB_FLOOR_BY_AREA[f.id]);
});
test('M13 steps distinguish bridges and indoor decks and rocky mountain files are packaged',()=>{
 const t=L.createTraversal();
 for(const [x,z,surface] of [[-25,51,'metal'],[40,35,'concrete'],[-40,12,'concrete'],[70,-108,'metal'],[100,35,'concrete']]){
  assert.equal(walkingSurface({player:{x,z,elevation:t.height(x,z)},surfacesAt:t.surfaces,time:0}),surface);
 }
 for(const channel of ['diff','nor','rough'])assert.ok(existsSync(new URL('../dist/assets/cc0-m13/rocky_terrain_'+channel+'_512.jpg',import.meta.url)));
});
test('the 22 relocated consoles are solid, clear of the route, and usable from the front',()=>{
 const t=L.createTraversal();assert.equal(L.OBJECTIVE_STATIONS.length,22);
 for(const s of L.OBJECTIVE_STATIONS){
  if(automaticStage(13,s.id))continue;
  const px=s.x+Math.sin(s.yaw)*1.35,pz=s.z+Math.cos(s.yaw)*1.35;
  assert.equal(t.height(px,pz,0,s.y+.04),s.y,s.id);
  clear(px,pz);assert.ok(cols.some(c=>c.id==='m13-console-'+s.id&&c.x===s.x&&c.z===s.z));
  const it=L.INTERACTIONS.find(i=>i.id===s.id);assert.ok(Math.hypot(px-it.x,pz-it.z)<it.radius);
 }
});

test('the 91 guided waypoints pass the actual moving-player collision radius',()=>{
 const game=new ArenaGame(cols,()=>.5,L.createTraversal());
 game.nextWave=-1;game.configureWeaponAccess({mode:'campaign',level:13});
 Object.assign(game.player,{x:L.START.x,z:L.START.z,elevation:L.START.y,grounded:true,verticalSpeed:0});
 for(const [stage,goal] of L.INTERACTIONS.entries())for(const {x,y,z} of [...L.GUIDES[stage].slice(1),goal]){
  let reached=false;
  for(let f=0;f<4600;f++){
   const dx=x-game.player.x,dz=z-game.player.z,dist=Math.hypot(dx,dz);
   if(dist<.27&&Math.abs(game.player.elevation-y)<.27){reached=true;break;}
   const yaw=Math.atan2(-dx,-dz);
   game.step(1/60,{x:0,z:-Math.min(1,dist*2.7),yaw,moveYaw:yaw});
  }
  assert.ok(reached,goal.id+' : '+[x,y,z].join(','));
 }
});

test('the two pod rows have a real overhead collector without moving the nine physical tank footprints',()=>{
 const pipes=cols.filter(c=>c.kind==='collecteur suspendu');
 assert.equal(pipes.length,2);
 assert.equal(L.TANKS.length,9);
 for(const tank of L.TANKS){
  const pipe=pipes.find(c=>c.id.startsWith(tank.id.startsWith('bio')?'bio':'stase'));
  assert.ok(Math.abs(tank.x-pipe.x)+Math.max(tank.w/2-.15,0)<=pipe.hx);
  assert.ok(pipe.y>tank.y+tank.h);
  assert.ok(cols.some(c=>c.kind===tank.id&&c.hx===tank.w/2&&c.hz===tank.d/2));
  assert.equal(height(tank.x,tank.z),L.Y);
 }
});
