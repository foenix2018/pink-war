import {createCombatObstacleIndex} from './combat-obstacle-index.js';

// Exact broad phase for the refuge, whose moving doors and R&D equipment
// retain their original collider references and precise narrow-phase tests.
export function installRefugeSpatialBudget(game,getWalls){
 const groundIndex=createCombatObstacleIndex({profile:true}),movingIndex=createCombatObstacleIndex({profile:true}),wallIndex=createCombatObstacleIndex({profile:true});
 let source=null,wallSource=null,fixed=[],moving=[],epoch=0,pose=null;
 const originalLocal=game.localObstacleCandidates,originalFoot=game.footGroundHeight;
 const memo=new Map();let calls=0,hits=0;
 function sync(){
  const next=game.obstacles,nextWalls=getWalls()||[];
  if(source!==next||wallSource!==nextWalls||fixed.length+moving.length!==next.length||next.some((o,i)=>o!==(i<fixed.length?fixed[i]:moving[i-fixed.length]))){
   // The live refuge builds obstacles as static walls followed by leaves
   // and movable R&D elements. ArenaGame's rail conversion preserves order.
   // Fall back to an unsplit grid for any unexpected replacement.
   const aligned=nextWalls.length<=next.length&&nextWalls.every((b,i)=>b===next[i]||
     (b.x===next[i]?.x&&b.z===next[i]?.z&&b.hx===next[i]?.hx&&b.hz===next[i]?.hz));
   const count=aligned?nextWalls.length:next.length;
   fixed=next.slice(0,count);moving=next.slice(count);
   source=next;wallSource=nextWalls;
  }
  groundIndex.sync(fixed);movingIndex.sync(moving);wallIndex.sync(wallSource);
  epoch++;memo.clear();pose=null;
 }
 function candidates(a,b=a,pad=0){
  if(source!==game.obstacles||source.length!==fixed.length+moving.length)sync();
  return [...groundIndex.forSegment(fixed,a,b,pad),...movingIndex.forSegment(moving,a,b,pad)];
 }
 function walls(a,b=a,pad=0){
  if(wallSource!==getWalls())sync();
  return wallIndex.forSegment(wallSource,a,b,pad);
 }
 function foot(x,z,standingHeight=game.player.elevation||0){
  calls++;if(source!==game.obstacles||source.length!==fixed.length+moving.length)sync();const p=game.player;
  if(!pose||pose.epoch!==epoch||pose.time!==game.time||pose.x!==p.x||pose.z!==p.z||pose.h!==standingHeight){
   pose={epoch,time:game.time,x:p.x,z:p.z,h:standingHeight,connected:new Set(game.surfacesAt(p.x,p.z).filter(s=>Math.abs(s.height-standingHeight)<.35).map(s=>s.id))};memo.clear();
  }
  const key=x+':'+z;
  if(memo.has(key)){hits++;return memo.get(key);}
  let floor=game.groundHeight(x,z,standingHeight);
  for(const s of game.surfacesAt(x,z))if(Math.abs(s.height-standingHeight)<1.8&&pose.connected.has(s.id))floor=Math.max(floor,s.height);
  if(memo.size<512)memo.set(key,floor);
  return floor;
 }
 sync();game.localObstacleCandidates=candidates;game.footGroundHeight=foot;
 return {sync,walls,stats:()=>{const a=groundIndex.stats(),b=movingIndex.stats();return {ground:{queries:a.queries,linear:a.linear+b.linear,candidates:a.candidates+b.candidates,rebuilds:a.rebuilds,movingRebuilds:b.rebuilds},walls:wallIndex.stats(),footCalls:calls,footHits:hits};},
  dispose(){if(game.localObstacleCandidates===candidates){if(originalLocal)game.localObstacleCandidates=originalLocal;else delete game.localObstacleCandidates;}if(game.footGroundHeight===foot)game.footGroundHeight=originalFoot;memo.clear();}};
}
