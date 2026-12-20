import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ArenaGame} from '../dist/game-logic.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {replaceHideoutBathroom} from '../dist/hideout-bathroom-renovation.js';
import {createHideoutDoorState} from '../dist/hideout-doors.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {createRefugeTraversal,extendRefugeLayout,REFUGE_STAIRS,stairY} from '../dist/aegis-refuge-layout.js';
import {FORUM_BRIDGE_STAIR,FORUM_BRIDGE_ROUTE,forumStairHeight} from '../dist/aegis-forum-bridge.js';
import {upperStairHeight,UPPER_GALLERY_FLIGHTS,UPPER_GALLERY_CONNECTIONS} from '../dist/aegis-upper-gallery-layout.js';
function setup(hero){
 const l=JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
 replaceHideoutBathroom([],l);extendAegisLayout(l);extendRefugeLayout(l);normalizeDistrictPlan(l);
 const nav=createHideoutNavigation(l),doors=createHideoutDoorState(l);
 const game=new ArenaGame([...l.colliders,...doors.colliders],()=>.5,createRefugeTraversal(),hero);
 game.nextWave=Infinity;game.invulnerable=Infinity;game.inHideout=true;game.toSpawn=0;
 return {l,nav,doors,game};
}
function walk(nav,doors,game,from,to){
 const p=game.player;Object.assign(p,from,{grounded:true,verticalSpeed:0});
 const route=nav.path(p,to);assert.ok(route?.length,JSON.stringify({from,to}));
 for(const node of route){
  let arrived=false;
  for(let i=0;i<960;i++){
   const dx=node.x-p.x,dz=node.z-p.z,d=Math.hypot(dx,dz),y=p.elevation;
   if(d<.18&&Math.abs(y-(node.elevation??y))<.32){arrived=true;break;}
   const yaw=-Math.atan2(dx,-dz);doors.update(1/60,p,{moving:true});game.step(1/60,{x:0,z:-Math.min(1,d/.4),yaw,moveYaw:yaw});
   assert.ok(Math.abs(y-p.elevation)<.35,JSON.stringify({node,p,y}));
  }
  assert.ok(arrived,JSON.stringify({from,to,node,at:[p.x,p.z,p.elevation]}));
 }
 assert.ok(Math.abs(p.elevation-to.elevation)<=.19,JSON.stringify({from,to,p}));
 assert.ok(Math.hypot(p.x-to.x,p.z-to.z)<=.23);
}
test('tap midway on all upper, forum and courtyard flights, from either landing and back',()=>{
 for(const hero of ['ghju','lylu']){
  const {nav,doors,game}=setup(hero);
  const steps=UPPER_GALLERY_FLIGHTS.map((f,i)=>{
   const x=f.x0+(f.x1-f.x0)*.51;
   return [{x,z:f.z,elevation:upperStairHeight(f,x)},UPPER_GALLERY_CONNECTIONS[i]];
  });
  const f=FORUM_BRIDGE_STAIR,z=(f.zBottom+f.zTop)*.5;
  steps.push([{x:f.x,z,elevation:forumStairHeight(z)},FORUM_BRIDGE_ROUTE]);
  for(const s of REFUGE_STAIRS){
   const z=(s.z0+s.z1)*.5;
   steps.push([{x:s.x,z,elevation:stairY(s,z)},[{x:s.x,z:s.z0-.82,elevation:s.high},{x:s.x,z:s.z1+.78,elevation:s.low}]]);
  }
  for(const [mid,ends] of steps)for(const edge of ends){
   assert.deepEqual(nav.walkPoint({...mid,y:mid.elevation}),mid);
   walk(nav,doors,game,edge,mid);walk(nav,doors,game,mid,edge);
  }
 }
});
test('click height resolves the proper walkable layer, not a railing or an unrelated lower floor',()=>{
 const {nav}=setup('ghju');
 assert.equal(nav.walkPoint({x:-51,y:0,z:100}),null);
 assert.equal(nav.walkPoint({x:-3,y:6.05,z:8.25}),null);
 assert.deepEqual(nav.walkPoint({x:-3,y:4.95,z:8.25}),{x:-3,z:8.25,elevation:4.95});
 assert.deepEqual(nav.walkPoint({x:-20,y:0,z:27.5}),{x:-20,z:27.5,elevation:0});
});
