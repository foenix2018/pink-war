import {createCombatObstacleIndex} from './combat-obstacle-index.js';

// Exact broad phase. The forest layout contains 700+ authored obstacles;
// clinic leaves translate continuously, so they never enter the static grid.
// Keep the original colliders and their order for all final collision tests.
export function installM07SupportBudget(game,{dynamic=[]}={}){
 const index=createCombatObstacleIndex({profile:true}),movingSet=new Set(dynamic);
 const originalLocal=game.localObstacleCandidates,originalMovement=game.movementObstacleCandidates;
 let source=null,count=-1,fixed=[],moving=[],order=new Map(),queries=0,linear=0,candidates=0;
 function sync(){
  source=game.obstacles;count=source.length;fixed=[];moving=[];order=new Map();
  source.forEach((shape,i)=>{
   order.set(shape,i);
   (movingSet.has(shape)||shape.kind==='clinic-transfer-door'||shape.dynamicLift||shape.liftId||shape.liftGateId?moving:fixed).push(shape);
  });
  index.sync(fixed);
 }
 function query(a,b=a,padding=0){
  if(source!==game.obstacles||count!==game.obstacles.length)sync();
  let selected=index.forSegment(fixed,a,b,padding);
  if(moving.length)selected=[...selected,...moving].sort((a,b)=>order.get(a)-order.get(b));
  queries++;linear+=source.length;candidates+=selected.length;return selected;
 }
 sync();game.localObstacleCandidates=query;game.movementObstacleCandidates=query;
 return {stats:()=>({...index.stats(),queries,linear,candidates,moving:moving.length,static:fixed.length}),
  dispose(){
   if(game.localObstacleCandidates===query){if(originalLocal)game.localObstacleCandidates=originalLocal;else delete game.localObstacleCandidates;}
   if(game.movementObstacleCandidates===query){if(originalMovement)game.movementObstacleCandidates=originalMovement;else delete game.movementObstacleCandidates;}
  }
 };
}
