import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m14-layout.js';
import {createConvergenceLift,SHAFT} from '../dist/m14-lift-pweis.js';
import {createM14Mission} from '../dist/m14-mission.js';
import {installN14SupportBudget} from '../dist/n14-support-budget.js';
import {footprintContains} from '../dist/world-collision.js';
const nativeGame=(hero='ghju',physical=true)=>{const lift=physical?createConvergenceLift():null,t=L.createTraversal({lift}),g=new ArenaGame(L.buildCollisions({lift}),()=>.4,t,hero);return {g,lift};};
function probePair(a,b,px,pz,h,x,z){for(const g of [a,b])Object.assign(g.player,{x:px,z:pz,elevation:h});assert.equal(b.groundHeight(x,z,h),a.groundHeight(x,z,h),JSON.stringify({x,z,h}));assert.equal(b.footGroundHeight(x,z,h),a.footGroundHeight(x,z,h),JSON.stringify({px,pz,x,z,h}));}
test('N14 exact native support across every collider edge, all authored routes and stacked surfaces',()=>{
 const {g:a}=nativeGame(),{g:b}=nativeGame(),budget=installN14SupportBudget(b);let n=0;
 function pair(x,z,h,dx=0,dz=0){probePair(a,b,x,z,h,x+dx,z+dz);n++;}
 for(const c of a.obstacles){for(const dx of [-c.hx,0,c.hx])for(const dz of [-c.hz,0,c.hz]){const x=c.x+dx,z=c.z+dz,h=(c.y||0)+c.height;pair(x,z,h);pair(x,z,h+.1,.001,-.001);}}
 for(const route of L.GUIDES)for(const p of route)for(const dx of [-.25,0,.25])for(const dz of [-.25,0,.25]){pair(p.x,p.z,p.y,dx,dz);}
 assert.ok(n>10000,n);const r=budget.stats();assert.ok(r.candidates<r.linear*.12,JSON.stringify(r));assert.ok(r.footRefreshes<r.footCalls);assert.equal(r.moving,9);console.log('N14 native equivalence',n,r);budget.dispose();assert.equal(b.localObstacleCandidates,undefined);assert.equal(b.footGroundHeight,ArenaGame.prototype.footGroundHeight);
});
test('N14 moving cabin, gates, same-time lift height changes, jump, reverse reset and upper checkpoint are exact',()=>{
 const A=nativeGame('lylu'),B=nativeGame('lylu'),budget=installN14SupportBudget(B.g);let n=0;
 for(const {g,lift} of [A,B]){Object.assign(g.player,{x:SHAFT.x,z:SHAFT.z,elevation:44,grounded:true});assert.ok(lift.start(0,g.player));}
 function inspect(h){for(const dx of [-4.18,-4.08,-3.9,-.2,0,.2,3.9,4.08,4.18])for(const dz of [-4.08,-.2,0,.2,4.08]){probePair(A.g,B.g,SHAFT.x,SHAFT.z,h,SHAFT.x+dx,SHAFT.z+dz);n++;}}
 for(let t=0;t<=12;t+=.25){for(const {g,lift} of [A,B]){Object.assign(g.player,{x:SHAFT.x,z:SHAFT.z,grounded:true,elevation:lift.y});g.time=t;lift.tick(t,g.player);}assert.equal(B.lift.y,A.lift.y);inspect(A.lift.y);inspect(A.lift.y+.8);}
 assert.equal(B.lift.mode,'upper');assert.equal(B.lift.y,68);
 // The lift may be reset without advancing game.time; membership is refreshed.
 inspect(68);for(const {lift} of [A,B])lift.reset(false);inspect(44);for(const {lift} of [A,B])lift.reset(true);inspect(68);
 for(const {g,lift} of [A,B]){g.replaceObstacles(L.buildCollisions({lift}));g.player.elevation=68;}inspect(68);assert.ok(budget.stats().rebuilds>=2);console.log('N14 cabin equivalence',n,budget.stats());budget.dispose();
});
test('N14 candidate list preserves original identity/order and contains every physically intersecting padded footprint',()=>{
 const {g}=nativeGame(),budget=installN14SupportBudget(g);let probes=0;
 for(const p of L.GUIDES.flat())for(const pad of [0,.38,.72]){const q={x:p.x,z:p.z};const selected=g.localObstacleCandidates(q,undefined,pad);const expected=g.obstacles.filter(c=>footprintContains(c,q.x,q.z,pad));assert.ok(expected.every(c=>selected.includes(c)));assert.deepEqual(selected,g.obstacles.filter(c=>selected.includes(c)));probes++;}
 assert.ok(probes>60);budget.dispose();
});
for(const hero of ['ghju','lylu'])test('N14 physical mission with support budget: 22 objectives, 44–68 m cabin, checkpoint and restore '+hero,()=>{
 const {g,lift}=nativeGame(hero),budget=installN14SupportBudget(g);let state,finished=0;const storage={getItem:()=>state,setItem:(_,v)=>{state=v},removeItem:()=>{state=null;}};const m=createM14Mission({game:g,characterId:hero,storage,campaign:true,hooks:{finish:()=>finished++}});m.start();g.damage=()=>{};const clear=()=>{for(const e of g.enemies)e.hp=0;};
 for(const [stage,goal] of L.INTERACTIONS.entries()){
  assert.equal(m.stageId,goal.id);Object.assign(g.player,{x:goal.x,z:goal.z,elevation:goal.y,grounded:true,verticalSpeed:0});m.update();clear();m.update();if(m.stage===stage&&!m.hold)m.interact();
  for(let check=0;check<5&&m.stage===stage;check++){
   if(m.hold)assert.equal(m.hold.name,goal.id);g.time+=(m.hold?.remaining??0)+.1;m.update();clear();m.update();
  }
  assert.ok(m.done.includes(goal.id),JSON.stringify({id:goal.id,current:m.stageId,hold:m.hold,time:g.time,groups:m.groups()[goal.id]}));
  if(goal.id==='lift'){assert.equal(lift.y,68);assert.equal(g.player.elevation,68);assert.equal(m.stageId,'arrival');assert.equal(g.footGroundHeight(SHAFT.x,SHAFT.z,68),68);m.restoreCheckpoint();assert.equal(g.player.elevation,68);assert.equal(lift.y,68);}
 }
 assert.equal(m.completed,true);assert.equal(finished,1);assert.equal(state,null);budget.dispose();
});
test('N14 integration installs after native physical traversal and disposes with page',()=>{const s=readFileSync(new URL('../dist/niveau14.js',import.meta.url),'utf8');assert.match(s,/if\(art.physicalLift\)\{traversal=L.createTraversal\(\{lift:createConvergenceLift\(\)\}\)/);assert.match(s,/game.reset\(characterId\);supportBudget\?\.dispose\(\);supportBudget=installN14SupportBudget\(game\)/);assert.match(s,/supportBudget:supportBudget\?\.stats\(\)/);assert.match(s,/pagehide[\s\S]*supportBudget\?\.dispose\(\)/);});
test('N14 native nonphysical fallback stays exact if the cabin asset is unavailable',()=>{
 const {g:a}=nativeGame('ghju',false),{g:b}=nativeGame('ghju',false),budget=installN14SupportBudget(b);let n=0;
 for(const p of L.GUIDES.flat())for(const dx of [-.3,0,.3])for(const dz of [-.3,0,.3]){probePair(a,b,p.x,p.z,p.y,p.x+dx,p.z+dz);n++;}
 assert.ok(n>100);budget.dispose();
});
