import {attachJanusGuards} from './m08-augmented-guards.js?v=human-roster-6-p9-v84';
import {createGuardSquad,guardSoldierProfile} from './campaign-guard-mind.js';
import {createGuardParts} from './m08-guard-neutralization.js?v=viseur214';
import {footprintContains,solidCollider} from './world-collision.js';
import {CAMPAIGN_ORDRE_STATIONS} from './campaign-human-stations.js?v=renforts-1';

const finite=(v)=>Number.isFinite(v);
export function guardPlacementOpen(game,v,radius=.29){
 const y=v.y,bounds=game.player?.worldBounds??game.traversal?.bounds;
 if(![v.x,v.y,v.z].every(finite))return false;
 if(bounds){
  if(v.x-radius<(bounds.minX??bounds.min??-Infinity)||v.x+radius>(bounds.maxX??bounds.max??Infinity)||
     v.z-radius<(bounds.minZ??bounds.min??-Infinity)||v.z+radius>(bounds.maxZ??bounds.max??Infinity))return false;
 }
 const surfaces=game.traversal?.surfaces?.(v.x,v.z,game.time??0)??[];
 const candidates=surfaces.map(f=>f.height).filter(finite);
 const floor=candidates.find(h=>Math.abs(h-y)<=.23)??game.traversal?.height?.(v.x,v.z,game.time??0,y+.23);
 if(finite(floor)&&Math.abs(floor-y)>.23)return false;
 return !game.obstacles.some(b=>solidCollider(b)&&!b.walkableSurface&&(b.y||0)+b.height>y+.14&&(b.y||0)<y+1.50&&footprintContains(b,v.x,v.z,radius));
}
export function normalizeGuardStation(spec,level,i,game){
 const bounds=spec.bounds??[spec.x-2.8,spec.x+2.8,spec.z-2.8,spec.z+2.8];
 const [x0,x1,z0,z1]=bounds;
 const open=(x,z,r=.29)=>x>=x0&&x<=x1&&z>=z0&&z<=z1&&guardPlacementOpen(game,{x,y:spec.y,z},r);
 const route=(spec.route??[]).map(p=>Array.isArray(p)?{x:p[0],z:p[1]}:{x:p.x,z:p.z});
 return {...spec,index:i,id:spec.id.startsWith('m')?spec.id:'m'+String(level).padStart(2,'0')+'-'+spec.id,
  phase:spec.phase??1.6+2.1*i,duty:spec.duty??'veille',role:'vigie',weapon:spec.weapon??'VIGIE-8',
  bounds,route,fallBounds:{x0,x1,z0,z1},fallWalkable:open,wideFall:spec.wideFall??false};
}
export function guardStageReached(spec,current,order){
 const start=spec.stage??spec.stageId;
 if(start==null)return true;
 if(current==null)return false;
 if(Array.isArray(start))return start.includes(current);
 if(typeof start==='number')return typeof current==='number'?current>=start:(order.indexOf(current)>=start);
 const first=order.indexOf(start),now=order.indexOf(current);
 return current===start||first>=0&&now>=first;
}
function ensureLootControl(collect){
 if(typeof document==='undefined')return null;
 const button=document.createElement('button');button.type='button';button.hidden=true;
 button.textContent='Récupérer la pièce électronique';
 button.style.cssText='position:fixed;z-index:24;left:50%;bottom:max(7rem,calc(env(safe-area-inset-bottom) + 6.5rem));transform:translateX(-50%);white-space:nowrap;border:1px solid #ffc8e07a;border-radius:1rem;background:#1a101cdc;color:#fff4fb;padding:.65rem .95rem;font:600 .85rem system-ui;cursor:pointer;';
 button.addEventListener('pointerdown',e=>e.stopPropagation());
 button.addEventListener('click',collect);
 document.body.append(button);return button;
}

export function mountCampaignGuards(T,scene,game,{level,characterId,stage=()=>null,stages=[],low=false,notice=()=>{},stations=CAMPAIGN_ORDRE_STATIONS[level]??[],canAct=()=>true,wrapStep=true}={}){
 const order=stages.map(s=>typeof s==='string'?s:s.id);
 const posts=stations.map((p,i)=>normalizeGuardStation(p,level,i,game));
 if(!posts.length)return {ready:Promise.resolve(true),collectNearby:()=>false,stats:()=>({posts:[]}),threatNear:()=>false,beforeStep(){},afterStep(){},reset(){},dispose(){}};
 const eligible=(p,beat)=>guardStageReached(p,beat,order);
 // Le soldat quitte son poste : sa chute et son arme doivent tenir là où il tombe, pas dans la pièce de départ.
 for(const p of posts){p.fallBounds={x0:-1e4,x1:1e4,z0:-1e4,z1:1e4};p.fallWalkable=(x,z,r=.29)=>{const y=squad?.crew.find(e=>e.guardId===p.id)?.elevation??p.y;return guardPlacementOpen(game,{x,y,z},r);};}
 const parts=createGuardParts(characterId,undefined,posts.map(p=>p.id));
 const squad=createGuardSquad(game,{profile:guardSoldierProfile(level),seed:level,open:v=>guardPlacementOpen(game,v)});
 const policy={
  range:squad.profile.sight+8,
  defender:(plan,post)=>squad.soldier(plan,post,posts.findIndex(p=>p.id===post.id)),
  sight:(p,player,ctx,soldier)=>squad.sight(p,player,ctx.wall,soldier.alerted()),
  plan:post=>({post,label:post.label,objective:post.id,kind:post.weapon==='VIGIE-8'?'impulsion':'poste',bounds:post.bounds,route:post.route,initialDelay:2.4+post.phase*.25,wait:2.1}),
  active:(p,ctx)=>eligible(p,ctx.stage)&&guardPlacementOpen(game,p),
  visible:(p,ctx)=>eligible(p,ctx?.stage)&&guardPlacementOpen(game,p)
 };
 const layer=attachJanusGuards(T,scene,[],{low,stations:posts,policy});
 let until=-Infinity,promptAt=-Infinity,occluded=(a,b)=>game.blockedByShot(a,b);
 const near=()=>canAct()&&game.state==='playing'&&layer.near(game.player,occluded,parts);
 const collectNearby=()=>{
  const item=near();if(!item||!layer.collect(item.id,parts))return false;
  if(button)button.hidden=true;notice('Pièce électronique récupérée',2.2);return true;
 };
 const button=ensureLootControl(collectNearby);
 const reset=()=>{until=promptAt=-Infinity;layer.reset();if(button)button.hidden=true;};
 const savedReset=game.reset, savedStep=game.step,savedEvent=game.event;
 game.reset=function(...a){const ret=savedReset.apply(this,a);reset();return ret;};
 game.event=function(type,detail,...rest){
  if(type==='shot'&&!detail?.hostile&&!detail?.partner&&!detail?.companion)until=game.time+1.25;
  return savedEvent.call(this,type,detail,...rest);
 };
 // Un autre module (caméras, tourelles) peut s'être branché par-dessus le nôtre : `dedans` empêche les deux de se rappeler sans fin.
 let previousTarget,previousImpact,dedans=false;
 const propTarget=(a,b,max,bullet)=>{
  if(dedans)return null;
  let prior;dedans=true;try{prior=previousTarget?.call(game,a,b,max,bullet);}finally{dedans=false;}
  if(!canAct()||bullet?.hostile||bullet?.partner||bullet?.companion)return prior??null;
  const beat=stage();
  const body=layer.hitbox(a,b,prior?.t??max,p=>eligible(p,beat)&&guardPlacementOpen(game,p));
  return body??prior??null;
 };
 const propImpact=(target,hit)=>{
  if(!target?.guardId||!posts.some(p=>p.id===target.guardId)){
   if(dedans)return;
   dedans=true;try{return previousImpact?.call(game,target,hit);}finally{dedans=false;}
  }
  const fell=hit?.bullet&&layer.impact(target,{...hit.bullet,damage:game.projectileDamageOf?.(hit.bullet,hit.at)??hit.bullet.damage},game.time,game.random);
  if(fell?.wounded)game.event('hit',{...hit.at,zone:target.zone==='haut'?'head':target.zone==='jambes'?'legs':'torso',playerSource:true});
  else if(fell){
   game.event('hit',{...hit.at,playerSource:true,neutralized:true});
   notice('Garde neutralisé · pièce électronique récupérable',2.2);
  }
 };
 function beforeStep(dt){
  // Missions may install their own device callbacks after the controller.
  // Compose once, preserving whichever camera/turret was already nearest.
  if(game.campaignPropTarget!==propTarget){previousTarget=game.campaignPropTarget;game.campaignPropTarget=propTarget;}
  if(game.onCampaignPropImpact!==propImpact){previousImpact=game.onCampaignPropImpact;game.onCampaignPropImpact=propImpact;}
  const player=game.player,beat=stage(),t=game.time;
  if(game.state==='playing'&&canAct())layer.stepDefense(dt,t,{active:true,stage:beat,player,wall:occluded,obstacles:game.obstacles,
   playerThreatened:t<until,fire:(a,b,ai)=>squad.shoot(a,b,ai)});
 }
 function afterStep(){
  const player=game.player;
  layer.setView({stage:stage(),player,wall:occluded});
  layer.update(game.time,{x:player.x,y:(player.elevation||0)+1.55,z:player.z});
  if(button&&game.time>=promptAt){
   promptAt=game.time+.12;button.hidden=!near();
  }
 }
 // Poings et pieds : seulement les postes en service à cette étape.
 const meleeBodies=()=>{if(!canAct())return [];const beat=stage(),on=new Set(posts.filter(p=>eligible(p,beat)).map(p=>p.id));return layer.bodies().filter(b=>on.has(b.guardId));};
 (game.meleeLayers??=new Set()).add(meleeBodies);
 if(wrapStep)game.step=function(dt,...args){beforeStep(dt);const result=savedStep.call(this,dt,...args);afterStep();return result;};
 game.humanGuardStats=layer.stats;
 return {ready:layer.ready,collectNearby,stats:layer.stats,reset,beforeStep,afterStep,
  threatNear(distance=12){const supported=new Set(posts.filter(p=>eligible(p,stage())).map(p=>p.id));return layer.stats().posts.some(p=>supported.has(p.id)&&!p.fall&&p.visible&&Math.abs(p.position.y-(game.player.elevation||0))<1.5&&Math.hypot(p.position.x-game.player.x,p.position.z-game.player.z)<distance);},
  dispose(){
   button?.remove();squad.clear();layer.dispose();game.reset=savedReset;game.step=savedStep;game.event=savedEvent;
   if(game.campaignPropTarget===propTarget)game.campaignPropTarget=previousTarget;
   if(game.onCampaignPropImpact===propImpact)game.onCampaignPropImpact=previousImpact;
   game.meleeLayers?.delete(meleeBodies);
   delete game.humanGuardStats;
  }};
}
