import {createCombatObstacleIndex} from './combat-obstacle-index.js';
import {batchN16StaticArt,installN16TightDrawCull} from './n16-render-optimization.js';
import {tileM15Terrain} from './n15-performance-budget.js';

// The city has a movable PWEIS barrier. Do not cache its position, even
// between mission.update() and the next simulation frame. Everything else
// in the fixed city layout is stationary until replaceObstacles().
export function installN17GroundIndex(game){
 const index=createCombatObstacleIndex({profile:true});
 let source=null,staticShapes=[],moving=[],order=new Map(),length=-1;
 let queries=0,linear=0,candidates=0;
 function sync(){
  source=game.obstacles;length=source.length;staticShapes=[];moving=[];order=new Map();
  source.forEach((shape,i)=>{
   order.set(shape,i);
   (shape.id==='pweis-relief-barrier'?moving:staticShapes).push(shape);
  });
  index.sync(staticShapes);
 }
 const query=(a,b=a,padding=0)=>{
  if(source!==game.obstacles||length!==game.obstacles.length)sync();
  let selected=index.forSegment(staticShapes,a,b,padding);
  if(moving.length)selected=[...selected,...moving].sort((a,b)=>order.get(a)-order.get(b));
  queries++;linear+=source.length;candidates+=selected.length;return selected;
 };
 sync();game.localObstacleCandidates=query;
 return {stats:()=>({...index.stats(),queries,linear,candidates,moving:moving.length,static:staticShapes.length}),dispose(){if(game.localObstacleCandidates===query)delete game.localObstacleCandidates;}};
}

// Keep the approved geometry and original objects for inspection and collision.
// Render-only copies are created once, after the exact Blender residual swap.
// Streaming groups, dynamic PWEIS props and all actor/FX meshes are untouched.
export function mountN17RenderBudget(T,renderer,root,camera){
 const staticDraws=batchN16StaticArt(T,root,{prefix:'N17',maxVertices:100000});
 const terrainTiles=tileM15Terrain(T,root,{cell:64,name:'Massif / terrain continu',prefix:'N17'});
 const cull=installN16TightDrawCull(T,renderer,root,camera);
 return {begin(active){cull.begin(active);},stats:()=>({staticDraws:staticDraws.stats(),terrainTiles:terrainTiles.stats(),tightDrawCull:cull.stats()}),
  dispose(){cull.dispose();terrainTiles.dispose();staticDraws.dispose();}};
}

// Shared presentation gate; the N17 API name stays stable.
export {createCampaignHeroPoseGate as createN17HeroPoseGate} from './campaign-hero-pose-gate.js?v=1';
