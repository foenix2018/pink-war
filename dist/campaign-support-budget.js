import {createCombatObstacleIndex} from './combat-obstacle-index.js';

// For reviewed layouts, share one conservative spatial grid between movement,
// floor support and the existing simulation index. Horizontally moving leaves
// are retained in every query, never cached in the grid. The final collision
// routines still see the original objects, original order and live heights.
export function installCampaignSupportBudget(game,{isDynamic=()=>false}={}){
 const index=createCombatObstacleIndex({profile:true});
 const prior={local:game.localObstacleCandidates,movement:game.movementObstacleCandidates,combat:game._combatIndex};
 let source=null,refs=[],fixed=[],moving=[],order=new Map(),queries=0,linear=0,candidates=0;
 function sync(obstacles=game.obstacles){
  if(obstacles!==game.obstacles)return;
  if(source!==obstacles||refs.length!==obstacles.length||refs.some((o,i)=>o!==obstacles[i])){
   source=obstacles;refs=[...obstacles];fixed=[];moving=[];order=new Map();
   obstacles.forEach((shape,i)=>{
    order.set(shape,i);
    (isDynamic(shape)||shape.dynamicLift||shape.liftId||shape.liftGateId?moving:fixed).push(shape);
   });
  }
  // Also verify the actual static horizontal bounds before a simulation step.
  // Vertical changes are evaluated in the narrow phase.
  index.sync(fixed);
 }
 function query(a,b=a,padding=0){
  if(source!==game.obstacles||refs.length!==game.obstacles.length)sync();
  let selected=index.forSegment(fixed,a,b,padding);
  if(moving.length)selected=[...selected,...moving].sort((a,b)=>order.get(a)-order.get(b));
  queries++;linear+=source.length;candidates+=selected.length;return selected;
 }
 function stats(){return {...index.stats(),queries,linear,candidates,moving:moving.length,static:fixed.length};}
 const adapter={sync,forSegment(obstacles,a,b,padding=0){
  // Navigation snapshots which do not share this exact live array must use
  // their own complete list instead of the current level's candidates.
  return obstacles===game.obstacles?query(a,b,padding):obstacles;
 },stats};
 sync();game.localObstacleCandidates=query;game.movementObstacleCandidates=query;game._combatIndex=adapter;
 function restore(key,value,ours){if(game[key]===ours){if(value===undefined)delete game[key];else game[key]=value;}}
 return {stats,sync,dispose(){
  restore('localObstacleCandidates',prior.local,query);
  restore('movementObstacleCandidates',prior.movement,query);
  restore('_combatIndex',prior.combat,adapter);
 }};
}
