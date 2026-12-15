import {chooseCampaignLanding,physicalIngressHint} from './campaign-enemy-context.js';
import {planPhysicalArrival,samplePhysicalArrival} from './campaign-physical-arrivals.js';
import {PORTAL_OPEN_SECONDS,PORTAL_CLOSE_SECONDS} from './electric-portal.js';
// Campaign arrival policy: initial units exist at load; all subsequent scripted
// units reserve their mission IDs immediately, then pass through the M02 gate.
export const ARRIVAL_CHARGE=PORTAL_OPEN_SECONDS,ARRIVAL_CROSSING=.70,ARRIVAL_HOLD=.75,ARRIVAL_CLOSE=PORTAL_CLOSE_SECONDS,MAX_ARRIVAL_GATES=2;
const states=new WeakMap(),busy=new WeakSet();
function state(game){let s=states.get(game);if(!s){s={slots:[],serial:0};states.set(game,s);}return s;}
export function resetCampaignArrivals(game){states.delete(game);}
export function queueCampaignArrival(game,e){
 if(!game?.campaignArrivalPolicy||!e||game.time<=0)return false;
 e.arrivalPending=true;e.arrivalVisible=false;
 // Do not announce a materialized unit before it crosses the gate.
 if(Array.isArray(game.events))game.events=game.events.filter(v=>v.type!=='spawn'||v.id!==e.id);
 return true;
}
export function activeCampaignEnemies(game){return (game?.enemies||[]).filter(e=>!e.arrivalPending);}
export function visibleCampaignEnemies(game){return (game?.enemies||[]).filter(e=>!e.arrivalPending||e.arrivalVisible);}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function gatePlan(game,e,s){
 const v=chooseCampaignLanding(game,e);
 if(v){Object.assign(e,{x:v.x,z:v.z,homeX:v.x,homeZ:v.z,homeHeight:v.y});
  if(e.form!=='probe')e.elevation=v.y;
  e.campaignLandingAdjusted=true;}
 const physical=planPhysicalArrival(game,e,e.campaignIngress??physicalIngressHint(game,e));
 if(physical)return {e,id:'campaign-ingress-'+(++s.serial),physical,openedAt:game.time,endX:physical.last.x,endZ:physical.last.z,endY:e.elevation||0,activated:false};
 const x=e.x,z=e.z,y=Number.isFinite(e.homeHeight)?e.homeHeight:(e.elevation||0),height=e.elevation||0;
 const yaw=Math.atan2(game.player.x-x,game.player.z-z),dx=Math.sin(yaw),dz=Math.cos(yaw);
 let back=1.10;const px=x-dx*back,pz=z-dz*back,r=Math.min(.65,e.radius||.55);
 const blocked=game.obstacles?.some(o=>Math.abs(px-o.x)<(o.hx||0)+r&&Math.abs(pz-o.z)<(o.hz||0)+r&&y+(e.aimHeight||1)> (o.y||0)&&y<(o.y||0)+(o.height||0));
 const floor=game.surfaceHeight?.(px,pz,game.time,y+.3);
 if(blocked||!Number.isFinite(floor)||Math.abs(floor-y)>.35||game.blocked?.({x:px,y:y+.8,z:pz},{x,y:y+.8,z}))back=0;
 return {e,id:'campaign-arrival-'+(++s.serial),x:x-dx*back,y,z:z-dz*back,yaw,openedAt:game.time,endX:x,endZ:z,endY:height,started:true,activated:false};
}
export function advanceCampaignArrivals(game){
 if(!game?.campaignArrivalPolicy)return [];
 const s=state(game),now=game.time,units=new Set(game.enemies);
 // Removed units (debug reset or mission transition) release their slot.
 s.slots=s.slots.filter(g=>units.has(g.e)||g.activated);
 for(const g of s.slots){
  if(g.activated||!units.has(g.e))continue;
  const age=now-g.openedAt;
  if(g.physical){
   const e=g.e,t=clamp(age/g.physical.duration,0,1),p=samplePhysicalArrival(g.physical,t);
   // Reserve IDs throughout the visible traversal, without duplicating combat.
   Object.assign(e,{arrivalVisible:true,x:p.x,z:p.z,elevation:g.endY,motionX:p.vx,motionZ:p.vz,yaw:p.yaw+Math.PI});
   if(t>=1){
    Object.assign(e,{x:g.endX,z:g.endZ,arrivalPending:false,attackTimer:Math.max(e.attackTimer||0,.6),motionX:0,motionZ:0});
    g.activated=true;game.event?.('spawn',{id:e.id,x:e.x,y:e.elevation+(e.aimHeight||1),z:e.z});
   }
   continue;
  }
  if(age<ARRIVAL_CHARGE)continue;
  const e=g.e,t=clamp((age-ARRIVAL_CHARGE)/ARRIVAL_CROSSING,0,1);
  e.arrivalVisible=true;e.x=g.x+(g.endX-g.x)*t;e.z=g.z+(g.endZ-g.z)*t;e.elevation=e.form==='probe'?g.y+Math.min(1.2,g.endY-g.y)+(Math.max(0,g.endY-g.y-1.2))*t:g.endY;
  e.motionX=(g.endX-g.x)/ARRIVAL_CROSSING;e.motionZ=(g.endZ-g.z)/ARRIVAL_CROSSING;e.yaw=g.yaw+Math.PI;
  if(t>=1){
   e.x=g.endX;e.z=g.endZ;e.elevation=g.endY;e.arrivalPending=false;e.arrivalVisible=true;e.attackTimer=Math.max(e.attackTimer||0,.6);e.motionX=e.motionZ=0;g.activated=true;
   game.event?.('spawn',{id:e.id,x:e.x,y:e.elevation+(e.aimHeight||1),z:e.z});
  }
 }
 // Finish an existing crossing before expiring its slot, even after a time jump.
 s.slots=s.slots.filter(g=>g.physical?!g.activated:now<g.openedAt+ARRIVAL_CHARGE+ARRIVAL_CROSSING+ARRIVAL_HOLD+ARRIVAL_CLOSE);
 for(const e of game.enemies){
  if(s.slots.length>=MAX_ARRIVAL_GATES)break;
  if(e.arrivalPending&&!s.slots.some(g=>g.e===e)){
   if(e.campaignIngress&&s.slots.some(g=>g.physical&&g.e.campaignIngress===e.campaignIngress&&now-g.openedAt<.85))continue;
   s.slots.push(gatePlan(game,e,s));
  }
 }
 return s.slots.filter(g=>!g.physical&&now<g.openedAt+ARRIVAL_CHARGE+ARRIVAL_CROSSING+ARRIVAL_HOLD).map(({id,x,y,z,yaw,openedAt})=>({id,x,y,z,yaw,openedAt}));
}
export function campaignPortalSites(game,{includeAuthored=false}={}){
 if(!game)return [];
 if(!game.campaignArrivalPolicy)return game.activePortals||[];
 const arrivals=advanceCampaignArrivals(game);
 if(!includeAuthored)return arrivals;
 return [...(game.activePortals||[]).filter(p=>!arrivals.some(a=>Math.hypot(a.x-p.x,a.z-p.z)<1.5&&Math.abs(a.y-(p.y||0))<.8)),...arrivals];
}
// Pending units remain in mission group counts but cannot participate in physics,
// AI, contact, projectile, IEM, companion or melee calculations.
export function withActiveCampaignEnemies(game,fn,{advance=false}={}){
 if(!game?.campaignArrivalPolicy||busy.has(game))return fn();
 if(advance)advanceCampaignArrivals(game);
 const held=game.enemies.filter(e=>e.arrivalPending);
 if(!held.length){const value=fn();if(advance)advanceCampaignArrivals(game);return value;}
 busy.add(game);game.enemies=activeCampaignEnemies(game);
 try{return fn();}finally{game.enemies.push(...held);busy.delete(game);if(advance)advanceCampaignArrivals(game);}
}
