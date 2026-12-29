import {createCombatObstacleIndex} from './combat-obstacle-index.js';

// Exact broad phase for the tour. Every moving cabin part and its console
// remains in the candidate list at all heights. No dynamic geometry is cached.
export function installN14SupportBudget(game){
 const index=createCombatObstacleIndex({profile:true});
 const originalCandidates=game.localObstacleCandidates,originalFoot=game.footGroundHeight;
 let source=null,length=-1,fixed=[],moving=[],order=new Map(),connected=new Set(),pose=null;
 let queries=0,linear=0,candidates=0,footCalls=0,footRefreshes=0;
 function sync(){
  source=game.obstacles;length=source.length;fixed=[];moving=[];order=new Map();pose=null;
  source.forEach((shape,i)=>{order.set(shape,i);(shape.dynamicLift||shape.id==='m14-console-lift'?moving:fixed).push(shape);});
  index.sync(fixed);
 }
 function current(){if(source!==game.obstacles||length!==game.obstacles.length)sync();}
 function query(a,b=a,padding=0){
  current();const nearby=index.forSegment(fixed,a,b,padding);
  const result=moving.length?[...nearby,...moving].sort((a,b)=>order.get(a)-order.get(b)):nearby;
  queries++;linear+=source.length;candidates+=result.length;return result;
 }
 function foot(x,z,standingHeight=game.player.elevation||0){
  current();footCalls++;
  const p=game.player,lift=game.traversal?.liftController;
  const state=[p,p.x,p.z,game.time,standingHeight,lift,lift?.y,lift?.mode];
  if(!pose||state.some((v,i)=>!Object.is(v,pose[i]))){
   pose=state;connected=new Set(game.surfacesAt(p.x,p.z).filter(s=>Math.abs(s.height-standingHeight)<.35).map(s=>s.id));footRefreshes++;
  }
  // Native ground calculation still evaluates moving colliders, slopes and
  // the exact height. Only the repeated connected-surface membership is reused.
  let floor=game.groundHeight(x,z,standingHeight);
  for(const s of game.surfacesAt(x,z))if(Math.abs(s.height-standingHeight)<1.8&&connected.has(s.id))floor=Math.max(floor,s.height);
  return floor;
 }
 sync();game.localObstacleCandidates=query;game.footGroundHeight=foot;
 return {stats:()=>({...index.stats(),queries,linear,candidates,moving:moving.length,static:fixed.length,footCalls,footRefreshes}),dispose(){
  if(game.localObstacleCandidates===query){if(originalCandidates)game.localObstacleCandidates=originalCandidates;else delete game.localObstacleCandidates;}
  if(game.footGroundHeight===foot)game.footGroundHeight=originalFoot;pose=null;connected.clear();
 }};
}
