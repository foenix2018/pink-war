import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ArenaGame} from '../dist/game-logic.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {replaceHideoutBathroom} from '../dist/hideout-bathroom-renovation.js';
import {createHideoutDoorState} from '../dist/hideout-doors.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {createRefugeTraversal,extendRefugeLayout,REFUGE_STATIONS} from '../dist/aegis-refuge-layout.js';
import {refugeSurface} from '../dist/aegis-refuge-acoustics.js';
import {FORUM_BRIDGE_DECKS,FORUM_BRIDGE_ROUTE,FORUM_BRIDGE_STAIR,forumStairHeight} from '../dist/aegis-forum-bridge.js';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {makeBriefingFeed,createBriefingBlackSteel} from '../dist/aegis-briefing-feed.js';
import {BRIEFING_FEED} from '../dist/aegis-refuge-layout.js';
function layout(){
 const l=JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
 replaceHideoutBathroom([],l);extendAegisLayout(l);extendRefugeLayout(l);normalizeDistrictPlan(l);return l;
}
test('the forum, joint and lounge are continuous on top, without filling the room or trapping the courtyard',()=>{
 const l=layout(),t=createRefugeTraversal();
 for(const d of FORUM_BRIDGE_DECKS){
  const x=(d.x1+d.x2)*.5,z=(d.z1+d.z2)*.5;
  assert.equal(t.height(x,z,0,.03),0,d.id);
  assert.equal(t.height(x,z,0,-4),-4.6,d.id);
  assert.equal(refugeSurface({x,z,elevation:0}),'metal');
 }
 for(let z=16.09;z<33;z+=.075)assert.equal(t.height(-18.5,z,0,.05),0,z);
 assert.equal(t.height(-11,27.8,0,.05),-4.6,'keep the uncovered courtyard margin');
 assert.ok(l.colliders.filter(b=>b.kind==='forum-bridge-stair-rail').every(r=>r.traversalFloor&&r.mantle===false));
 const s=FORUM_BRIDGE_STAIR;
 let p=s.low;
 for(let n=0;n<s.steps;n++){
  const z=s.zBottom+(n+.5)*(s.zTop-s.zBottom)/s.steps,h=forumStairHeight(z);
  assert.ok(h>p&&h-p<.18);p=h;
  assert.equal(t.height(s.x,z,0,h+.005),h);
 }
});
test('both heroes walk from the apartment over the ceiling and enter the actual lounge, in both directions',()=>{
 for(const hero of ['ghju','lylu']){
  const l=layout(),nav=createHideoutNavigation(l),doors=createHideoutDoorState(l);
  const game=new ArenaGame([...l.colliders,...doors.colliders],()=>.5,createRefugeTraversal(),hero);
  Object.assign(game.player,l.spawn);game.nextWave=Infinity;game.invulnerable=Infinity;game.inHideout=true;game.toSpawn=0;
  const p=game.player,lounge=REFUGE_STATIONS.find(r=>r.id==='lounge');
  const console=l.colliders.find(c=>c.id==='salon-console-entree');
  assert.ok(console&&console.x-console.hx>-16.0&&console.y===-4.6,'the hall furniture keeps away from the aperture');
  const tv=REFUGE_STATIONS.find(r=>r.id==='lounge-tv');
  assert.ok(nav.path(lounge,tv)?.length,'the entrance furniture does not block the original television');

  for(const [to,via] of [[{x:-19.7,z:22,elevation:0}],[{x:-18.5,z:32.7,elevation:0}],[lounge,true],[{x:-18.5,z:31.2,elevation:0},true],[l.spawn]]){
   const route=nav.path(p,to);assert.ok(route?.length,JSON.stringify({to,start:[p.x,p.z,p.elevation]}));
   if(via) assert.ok(route.some(r=>FORUM_BRIDGE_ROUTE.some(q=>r.x===q.x&&r.z===q.z&&r.elevation===q.elevation)));
   for(const node of route){
    let reached=false;
    for(let i=0;i<1400;i++){
     const x=node.x-p.x,z=node.z-p.z,d=Math.hypot(x,z);
     if(d<.19){reached=true;break;}
     const y=p.elevation,yaw=-Math.atan2(x,-z);
     doors.update(1/60,p,{moving:true});game.step(1/60,{x:0,z:-Math.min(1,d/.4),yaw,moveYaw:yaw});
     assert.ok(Math.abs(y-p.elevation)<.33,JSON.stringify({node,y,feet:p.elevation}));
    }
    assert.ok(reached,JSON.stringify({to,node,at:[p.x,p.z,p.elevation]}));
   }
   assert.ok(Math.abs(p.elevation-(to.elevation||0))<.2,JSON.stringify({to,at:[p.x,p.z,p.elevation]}));
   assert.ok(Math.hypot(p.x-to.x,p.z-to.z)<.34);
  }
 }
});

test('power and data connect actual endpoints without taking the forum path',()=>{
 const l=layout(),t=createRefugeTraversal(),nav=createHideoutNavigation(l);
 const {relay,tray,tableEnd,floor}=BRIEFING_FEED;
 assert.ok(l.colliders.some(b=>b.id==='briefing-distribution'&&b.x===relay.x));
 assert.ok(nav.clear({x:-24.7,z:21.35,elevation:floor},{x:-24.7,z:23.7,elevation:floor}));
 assert.equal(t.height(-24.7,tray.z,0,floor+.01),floor);
 const mat=new T.MeshStandardMaterial(),black=createBriefingBlackSteel(mat);
 for(const low of [true,false]){
  const feed=makeBriefingFeed(T,{black,steel:mat,rubber:mat,glow:mat,paper:mat,low});
  const data=feed.stats();
  assert.ok(data.draws<=7&&data.splitPieces>=55);
  assert.equal(data.cables,2);
  assert.ok(tray.top<.08);
  for(const [a,b,c] of data.routes){
   assert.deepEqual(a.at(-1),b[0]);assert.deepEqual(b.at(-1),c[0]);
   assert.equal(c.at(-1)[0],tableEnd.x);
   assert.equal(c.at(-1)[1],floor+tableEnd.h);
   assert.ok(Math.abs(a[0][0]-relay.x)<.12);
  }
  feed.dispose();
 }
 black.dispose();mat.dispose();
});

test('both heroes can walk from Forum concierge to the real Archive terminal and back',()=>{
 for(const hero of ['ghju','lylu']){
  const l=layout(),nav=createHideoutNavigation(l),doors=createHideoutDoorState(l);
  const forum=REFUGE_STATIONS.find(r=>r.id==='forum-welcome'),archive=REFUGE_STATIONS.find(r=>r.id==='hub-archive');
  const g=new ArenaGame([...l.colliders,...doors.colliders],()=>.5,createRefugeTraversal(),hero);
  Object.assign(g.player,forum,{grounded:true});g.nextWave=Infinity;g.invulnerable=Infinity;g.inHideout=true;g.toSpawn=0;
  let p=g.player;
  for(const to of [archive,forum]){
   const route=nav.path(p,to);assert.ok(route?.length,hero);
   for(const node of route){
    let reached=false;
    for(let i=0;i<1800;i++){
     const x=node.x-p.x,z=node.z-p.z,dist=Math.hypot(x,z);
     if(dist<.19){reached=true;break;}
     const y=p.elevation,yaw=-Math.atan2(x,-z);
     doors.update(1/60,p,{moving:true});g.step(1/60,{x:0,z:-Math.min(1,dist/.4),yaw,moveYaw:yaw});
     assert.ok(Math.abs(y-p.elevation)<.36,JSON.stringify({p,node}));
    }
    assert.ok(reached,JSON.stringify({p,node}));
   }
   assert.ok(Math.hypot(to.x-p.x,to.z-p.z)<.34);assert.ok(Math.abs(to.elevation-p.elevation)<.22);
  }
 }
});
