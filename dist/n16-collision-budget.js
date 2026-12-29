import {createCombatObstacleIndex} from './combat-obstacle-index.js';

// N16 is a large fixed map with 2,600+ collision shapes. Its doors replace
// the obstacle array at stage transitions; no horizontal moving platforms.
// Keep the original objects and their original order, and feed the same
// narrow-phase functions only the conservative candidates. Vertical bounds,
// slope, gate state and the physical surface are still evaluated normally.
export function installN16CollisionBudget(game){
 const index=createCombatObstacleIndex({profile:true});
 let source=null,length=-1,order=new Map();
 const presentation={queries:0,linear:0,candidates:0};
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
  if(source!==game.obstacles||length!==game.obstacles.length){
   source=game.obstacles;length=source.length;order=new Map(source.map((o,i)=>[o,i]));
  }
  const revision=index.stats().rebuilds;index.sync(source);
  if(index.stats().rebuilds!==revision)order=new Map(source.map((o,i)=>[o,i]));
 }
 const candidates=(a,b=a,padding=0)=>{
  if(source!==game.obstacles||length!==game.obstacles.length)sync();
  return index.forSegment(game.obstacles,a,b,padding);
 };
 // Short camera/optical rays use the same local index. Long diagonal aim
 // rays are split only for the broad phase: the original whole ray is
 // still used for every narrow-phase intersection. Union and original
 // ordering preserve the nearest hit, gate and tie behaviour.
 function presentationCandidates(a,b=a,padding=0,raw=null){
  if(source!==game.obstacles||length!==game.obstacles.length)sync();
  const span=Math.max(Math.abs(b.x-a.x),Math.abs(b.z-a.z));
  const n=Math.ceil(span/28);
  let result;
  if(!Number.isFinite(n)||n>32||n<=1||padding>1)result=candidates(a,b,padding);
  else{
   const chosen=new Set();
   let prev=a;
   for(let i=1;i<=n;i++){
    const t=i/n,next=i===n?b:{x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t};
    for(const o of candidates(prev,next,padding))chosen.add(o);
    prev=next;
   }
   result=[...chosen].sort((a,b)=>order.get(a)-order.get(b));
  }
  // N16's camera and aim historically read the authored collider list.
  // ArenaGame derives open-frame shot parts in the same order. For those
  // callers translate back to the original collider, preserving even
  // their existing rail occlusion semantics, not just physical bounds.
  if(raw&&raw!==source){
   if(raw.length!==source.length)result=raw;
   else result=result.map(o=>raw[order.get(o)]);
  }
  presentation.queries++;presentation.linear+=(raw??source).length;presentation.candidates+=result.length;
  return result;
 }
 sync();game.localObstacleCandidates=candidates;if(typeof game.traversal?.footSurfaces==='function')game.footGroundHeight=foot;
 return {sync,presentationCandidates,stats:()=>({...index.stats(),footCalls,footHits,footRefreshes,presentation:{...presentation}}),dispose(){if(game.localObstacleCandidates===candidates)delete game.localObstacleCandidates;if(game.footGroundHeight===foot)game.footGroundHeight=originalFoot;memo.clear();}};
}
