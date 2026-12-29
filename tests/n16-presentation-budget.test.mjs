import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m16-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {installN16CollisionBudget} from '../dist/n16-collision-budget.js';
import {shotIntersection,segmentBox} from '../dist/world-collision.js';
import {shoulderClearance} from '../dist/shoulder-camera-boom.js';
import {visualStance} from '../dist/posture-visual.js';
import {readFileSync} from 'node:fs';
const rnd=(()=>{let s=11827;return()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);})();
const points=[...L.GUIDES.flat(),...L.INTERACTIONS,L.START].filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.z));
function hits(list,a,b,trace){return list.map(o=>[o,trace(a,b,o)]).filter(x=>x[1]!==null);}
test('camera, stance, long aim and optical occlusion retain exact real-map intersections across gates',async()=>{
 // Presentation-only differential: use authentic colliders, skip expensive unrelated navigation raster.
 const traversal=L.createTraversal(),game=new ArenaGame([],()=>.5,{...traversal,navigation:null},'ghju'),budget=installN16CollisionBudget(game);
 const {openFrameObstacles}=await import('../dist/open-frame-shots.js');
 let checks=0;
 for(const gateOpen of [false,true]){
  const raw=L.buildCollisions({gateOpen});game.obstacles=openFrameObstacles(raw);budget.sync();
  const full=game.obstacles;
  for(let i=0;i<points.length*8;i++){
   const p=points[i%points.length],x=p.x+(rnd()-.5)*8,z=p.z+(rnd()-.5)*8;
   const elevation=game.surfaceHeight(x,z,game.time,Infinity),a={x,y:elevation+1.6,z};
   const angle=rnd()*Math.PI*2,dist=[4.2,12,30,220][i%4],b={x:x+Math.sin(angle)*dist,y:a.y+(rnd()-.5)*5,z:z+Math.cos(angle)*dist};
   const subset=budget.presentationCandidates(a,b);
   for(const trace of [shotIntersection,segmentBox])assert.deepEqual(hits(subset,a,b,trace),hits(full,a,b,trace));
   assert.deepEqual(hits(budget.presentationCandidates(a,b,0,raw),a,b,shotIntersection),hits(raw,a,b,shotIntersection));
   if(dist===4.2)assert.equal(shoulderClearance(a,b,budget.presentationCandidates(a,b,.2,raw)),shoulderClearance(a,b,raw));
   if(i%8===0){
    const player={x,z,elevation,crouched:false},base={userData:{}},fast={userData:{}};
    for(let t=0;t<6;t++){
     if(t>0)player.crouched=true;
     assert.equal(visualStance(base,player,t/60,{obstacles:full}),visualStance(fast,player,t/60,{obstacles:budget.presentationCandidates(player,player,.2)}));
    }
   }
   checks++;
  }
 }
 const s=budget.stats().presentation;console.log('N16 actual map queries:',checks,'presentation candidates:',s);
 assert.ok(checks>1000);assert.ok(s.candidates/s.linear<.12);budget.dispose();
});
test('new presentation paths wired to actual N16 entry without replacing exact narrow phase',()=>{
 const s=readFileSync(new URL('../dist/niveau16.js',import.meta.url),'utf8'),html=readFileSync(new URL('../dist/niveau16.html',import.meta.url),'utf8');
 assert.match(s,/shoulderClearance\(start,end,collisionBudget\?\.presentationCandidates\(start,end,\.2,collisions\)/);
 assert.match(s,/presentationCandidates\(camera.position,far,0,collisions\)\?\?collisions\)\{const hit=shotIntersection/);
 assert.match(s,/wallCandidates:collisionBudget\?\.presentationCandidates/);
 assert.match(s,/n16-collision-budget.js\?v=foot-v28-presentation-v75/);
 assert.match(html,/hero-reveal-v40-presentation-v75/);
});
