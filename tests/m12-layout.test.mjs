import {RESONANCE_BAYS,bayPoint,bayCollisionSpec} from '../dist/m12-resonance-bays.js';
import {SOURCES,mix} from '../dist/m12-acoustics.js';
import {ArenaGame} from '../dist/game-logic.js';
import {M12_FLOOR_BY_AREA,M12_FLOOR_METRIC} from '../dist/m12-floor-spec.js';
import {walkingSurface} from '../dist/surface-steps.js';
import {footprintContains,bodyOverlapsHeight} from '../dist/world-collision.js';
import test from 'node:test';import assert from 'node:assert/strict';
import {ROUTE,FLOORS,INTERACTIONS,OBJECTIVE_STATIONS,DOME_EMITTERS,START,buildCollisions,createTraversal,STAGES,ENCOUNTERS} from '../dist/m12-layout.js';
const t=createTraversal(),obs=buildCollisions();const blocked=(x,y,z)=>obs.some(o=>!o.walkableSurface&&bodyOverlapsHeight({x,z,elevation:y,bodyHeight:1.65},o)&&footprintContains(o,x,z,.3));
test('M12 38 segments are supported and clear of authored obstacles',()=>{assert.equal(ROUTE.length,39);for(let i=0;i<ROUTE.length-1;i++)for(let k=0;k<=40;k++){const [x,y,z]=ROUTE[i].map((v,j)=>v+(ROUTE[i+1][j]-v)*k/40);assert.ok(t.surfaces(x,z).some(s=>Math.abs(s.height-y)<.35),'surface '+i+'/'+k);assert.equal(blocked(x,y,z),false,'collision '+i+'/'+k);assert.ok(!FLOORS.some(f=>x>=f.x1&&x<=f.x2&&z>=f.z1&&z<=f.z2&&f.height>y+.3),'platform overhead '+i+'/'+k);}});
test('M12 twelve actions and their combat groups have a usable floor',()=>{assert.equal(INTERACTIONS.length,12);assert.equal(STAGES.length,13);for(const p of INTERACTIONS){assert.equal(t.height(p.x,p.z,0,p.y+.3),p.y,p.id);assert.equal(blocked(p.x,p.y,p.z),false,p.id);for(const u of ENCOUNTERS[p.id]){const y=t.height(u.x,u.z);assert.ok(y>=0,p.id+' spawn floor');assert.equal(blocked(u.x,y,u.z),false,p.id+' spawn obstacle');}}});

test('the twelve new consoles and four dome emitters have physical footprints and accessible faces',()=>{
 assert.equal(OBJECTIVE_STATIONS.length,12);
 for(const s of OBJECTIVE_STATIONS){
  const approach={x:s.x+Math.sin(s.yaw)*.97,z:s.z+Math.cos(s.yaw)*.97},
   trigger=INTERACTIONS.find(i=>i.id===s.id);
  assert.equal(blocked(s.x,s.y,s.z),true,s.id+' footprint');
  assert.equal(t.height(approach.x,approach.z,0,s.y+.03),s.y,s.id+' support');
  assert.equal(blocked(approach.x,s.y,approach.z),false,s.id+' approach');
  assert.ok(Math.hypot(trigger.x-approach.x,trigger.z-approach.z)<trigger.radius,s.id+' use');
 }
 assert.equal(DOME_EMITTERS.length,4);for(const [x,z] of DOME_EMITTERS)assert.ok(blocked(x,16,z));
});
test('M12 allocations preserve the thermal/refuge identity and material-based footsteps',()=>{
 assert.equal(Object.keys(M12_FLOOR_BY_AREA).length,FLOORS.length);
 assert.equal(new Set(Object.values(M12_FLOOR_BY_AREA)).size,6);
 for(const f of FLOORS){
  const key=M12_FLOOR_BY_AREA[f.id];assert.ok(M12_FLOOR_METRIC[key].tile>1);
  const surface=t.surfaces(f.x,f.z).find(s=>s.id===f.id);
  assert.equal(surface.surface,M12_FLOOR_METRIC[key].sound);
 }
 for(const [x,z,surface] of [[-102,56,'concrete'],[-84,-24,'tarmac'],[-38,-33,'metal'],[5,-34,'concrete']]){
  assert.equal(walkingSurface({player:{x,z,elevation:t.height(x,z)},surfacesAt:t.surfaces,time:0}),surface);
 }
});
test('M12 is walkable from refuge to evacuation with the same ArenaGame movement and collisions',()=>{
 const game=new ArenaGame(obs,()=>.5,t);
 game.nextWave=-1;game.configureWeaponAccess({mode:'campaign',level:12});
 Object.assign(game.player,{x:START.x,z:START.z,elevation:START.y,grounded:true,verticalSpeed:0});
 for(const [x,y,z] of ROUTE.slice(1)){
  let reached=false;
  for(let f=0;f<1700;f++){
   const dx=x-game.player.x,dz=z-game.player.z,dist=Math.hypot(dx,dz);
   if(dist<.24&&Math.abs(game.player.elevation-y)<.24){reached=true;break;}
   const yaw=Math.atan2(-dx,-dz);
   game.step(1/60,{x:0,z:-Math.min(1,dist*2.7),yaw,moveYaw:yaw});
  }
  assert.ok(reached,'waypoint '+[x,y,z].join(','));
 }
});

test('resonance wings have accessible doors, real furniture collision and an intact central approach',()=>{
 assert.deepEqual(RESONANCE_BAYS.map(b=>b.id),['triage','optique']);
 for(const bay of RESONANCE_BAYS){
  for(const body of bayCollisionSpec(bay)){
   const [x,y,z]=bayPoint(bay,body.u,body.bottom,body.v);
   assert.equal(t.height(x,z,0,16.2),16,body.id+' supported');
   if(body.bottom===0)assert.ok(blocked(x,y,z),body.id+' solid');
   else assert.equal(blocked(x,16,z),false,body.id+' leaves standing clearance');
  }
  for(const v of [3.3,2.4,1.8,1.2,.7]){
   const [x,y,z]=bayPoint(bay,0,0,v);
   assert.equal(blocked(x,y,z),false,bay.id+' front door');
  }
 }
 for(let z=-49;z<=-40;z+=.15)for(const x of [4.4,4.7,5,5.3,5.6])assert.equal(blocked(x,16,z),false);
});
test('recorded dome machinery has local, stage-aware sources',()=>{
 const triage=SOURCES.find(s=>s.id==='resonance-triage'),optics=SOURCES.find(s=>s.id==='resonance-optique');
 assert.equal(triage.kind,'vent');assert.equal(optics.kind,'generator');
 assert.deepEqual(optics.on,['noyau']);
 const sourceAt=(s,done=[])=>mix({x:s.x,z:s.z,elevation:16},0,{done}).sources.find(v=>v.id===s.id);
 assert.ok(sourceAt(triage).level>0);
 assert.equal(sourceAt(optics),undefined);
 assert.ok(sourceAt(optics,['noyau']).level>0);
 assert.equal(sourceAt({...optics,z:optics.z+17},['noyau']),undefined);
});
