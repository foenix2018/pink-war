import {createCombatObstacleIndex} from './combat-obstacle-index.js';

// N16 is a large fixed map with 2,600+ collision shapes. Its doors replace
// the obstacle array at stage transitions; no horizontal moving platforms.
// Keep the original objects and their original order, and feed the same
// narrow-phase functions only the conservative candidates. Vertical bounds,
// slope, gate state and the physical surface are still evaluated normally.
export function installN16CollisionBudget(game){
 const index=createCombatObstacleIndex({profile:true});
 let source=null,length=-1;
 // A stance evaluates many real sole probes at the same committed player
 // position. Reuse connected support IDs and exact repeated coordinates for
 // that simulation instant; no spatial rounding or sampling approximation.
 const originalFoot=game.footGroundHeight;let poseTime,poseX,poseZ,poseStanding,poseObstacles,connected=new Set(),memo=new Map(),footCalls=0,footHits=0,footRefreshes=0;
 const foot=(x,z,standingHeight=game.player.elevation||0)=>{
  const p=game.player;footCalls++;
  if(poseTime!==game.time||poseX!==p.x||poseZ!==p.z||poseStanding!==standingHeight||poseObstacles!==game.obstacles){
   poseTime=game.time;poseX=p.x;poseZ=p.z;poseStanding=standingHeight;poseObstacles=game.obstacles;memo.clear();
   connected=new Set(game.traversal.footSurfaces(p.x,p.z,game.time).filter(s=>Math.abs(s.height-standingHeight)<.35).map(s=>s.id));footRefreshes++;
  }
  const key=x+':'+z;if(memo.has(key)){footHits++;return memo.get(key);}
  let floor=game.groundHeight(x,z,standingHeight);
  for(const s of game.traversal.footSurfaces(x,z,game.time))if(Math.abs(s.height-standingHeight)<1.8&&connected.has(s.id))floor=Math.max(floor,s.height);
  if(memo.size<512)memo.set(key,floor);return floor;
 };
 function sync(){
  source=game.obstacles;length=source.length;index.sync(source);
 }
 const candidates=(a,b=a,padding=0)=>{
  if(source!==game.obstacles||length!==game.obstacles.length)sync();
  return index.forSegment(game.obstacles,a,b,padding);
 };
 sync();game.localObstacleCandidates=candidates;if(typeof game.traversal?.footSurfaces==='function')game.footGroundHeight=foot;
 return {sync,stats:()=>({...index.stats(),footCalls,footHits,footRefreshes}),dispose(){if(game.localObstacleCandidates===candidates)delete game.localObstacleCandidates;if(game.footGroundHeight===foot)game.footGroundHeight=originalFoot;memo.clear();}};
}
