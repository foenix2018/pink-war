import {createCombatObstacleIndex} from './combat-obstacle-index.js';

// N16 is a large fixed map with 2,600+ collision shapes. Its doors replace
// the obstacle array at stage transitions; no horizontal moving platforms.
// Keep the original objects and their original order, and feed the same
// narrow-phase functions only the conservative candidates. Vertical bounds,
// slope, gate state and the physical surface are still evaluated normally.
export function installN16CollisionBudget(game){
 const index=createCombatObstacleIndex({profile:true});
 let source=null,length=-1;
 function sync(){
  source=game.obstacles;length=source.length;index.sync(source);
 }
 const candidates=(a,b=a,padding=0)=>{
  if(source!==game.obstacles||length!==game.obstacles.length)sync();
  return index.forSegment(game.obstacles,a,b,padding);
 };
 sync();game.localObstacleCandidates=candidates;
 return {sync,stats:index.stats,dispose(){if(game.localObstacleCandidates===candidates)delete game.localObstacleCandidates;}};
}
