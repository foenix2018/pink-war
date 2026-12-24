import {normalizeGuardStation,guardPlacementOpen,guardStageReached} from './campaign-human-guards.js?v=8';
import {ORDRE_REINFORCEMENTS} from './campaign-human-reinforcements.js?v=1';
import {janusDefenderCanStep,janusDefensePlan,guardShelterArea} from './m08-defender-posts.js?v=stations-1';
import {ORDRE_PROFILES} from './campaign-defenders.js';
import {createGuardSquad,guardSoldierProfile} from './campaign-guard-mind.js';

export const JANUS_EXTRA_GUARDS=ORDRE_REINFORCEMENTS[8];
export function janusGuardRoster(native,towers,game,order){
 const extra=JANUS_EXTRA_GUARDS.map((s,i)=>({...normalizeGuardStation(s,8,i+native.length,game),reinforcement:true}));
 const reached=(p,ctx)=>!p.reinforcement||guardStageReached(p,ctx?.stage,order);
 // Les vigies des guérites gardent leur cabine et leur échelle ; les renforts au sol forment une vraie escouade.
 let live=game,liveObstacles=null;
 const view=()=>({...live,player:live.player,time:live.time,obstacles:liveObstacles??live.obstacles,traversal:live.traversal??game.traversal});
 const squad=createGuardSquad(game,{profile:guardSoldierProfile(8),seed:8,open:v=>guardPlacementOpen(view(),v)});
 const sentry=new Set(extra.map(p=>p.id));
 for(const p of extra){p.fallBounds={x0:-1e4,x1:1e4,z0:-1e4,z1:1e4};p.fallWalkable=(x,z,r=.29)=>guardPlacementOpen(view(),{x,y:squad.crew.find(e=>e.guardId===p.id)?.elevation??p.y,z},r);}
 const policy={
  squad,range:squad.profile.sight+8,
  bind(g,obstacles){if(!g)return;if(live!==g){live=g;squad.bind(g);}liveObstacles=obstacles??g.obstacles;},
  defender:(plan,post)=>sentry.has(post.id)?squad.soldier(plan,post,extra.findIndex(p=>p.id===post.id)):null,
  sight:(p,player,ctx,soldier)=>soldier.alerted?squad.sight(p,player,ctx.wall,soldier.alerted()):undefined,
  profile:ORDRE_PROFILES.janus,
  plan:p=>!p.reinforcement?janusDefensePlan(p):({
   post:p,label:p.label,objective:p.id,kind:p.weapon==='VIGIE-8'?'impulsion':'poste',
   bounds:p.bounds,route:p.route,initialDelay:2.4+.22*p.phase,wait:2.1
  }),
  active:(p,ctx)=>reached(p,ctx)&&(!p.reinforcement||guardPlacementOpen({...game,obstacles:ctx.obstacles??game.obstacles},p)),
  visible:reached,
  walkable:(plan,v,ctx,coverRoute)=>{
   if(!plan.post.reinforcement){
    const local=coverRoute?guardShelterArea(plan):plan;
    return janusDefenderCanStep(local,v,towers,ctx.obstacles,ctx.player);
   }
   const [x0,x1,z0,z1]=plan.bounds,player=ctx.player;
   return v.x>=x0&&v.x<=x1&&v.z>=z0&&v.z<=z1&&guardPlacementOpen({...game,obstacles:ctx.obstacles??game.obstacles},v)&&
     (Math.abs((player?.elevation||0)-v.y)>.75||Math.hypot((player?.x??Infinity)-v.x,(player?.z??Infinity)-v.z)>.57);
  }
 };
 return {stations:[...native.map(p=>({...p,nativeJanus:true})),...extra],policy};
}
