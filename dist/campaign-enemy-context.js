import {footprintContains,segmentBox,solidCollider} from './world-collision.js';

// Clear progression from a few local posts to active compounds. These are
// game pacing settings, not enemy buffs: no hidden knowledge or extra HP.
export const CAMPAIGN_PRESSURE=Object.freeze([
  [1,.75,3.8,10],[2,.75,3.8,10],[3,.72,4.2,12],[4,.67,4.6,12],[5,.70,4.3,11],
  [6,.65,4.8,13],[7,.69,4.4,11],[8,.59,5.2,13],[9,.60,5.0,13],[10,.55,5.5,14],
  [11,.54,5.5,14],[12,.55,5.3,13],[13,.50,5.8,14],[14,.48,6.1,14],[15,.47,6.0,14],
  [16,.56,5.1,12],[17,.45,6.4,15],[18,.43,6.5,15],[19,.40,7,16],[20,.46,6.1,15]
].map(([chapter,react,memory,homeRange])=>Object.freeze({chapter,react,memory,homeRange})));

const profile=level=>CAMPAIGN_PRESSURE[Math.max(0,Math.min(19,(Number(level)||1)-1))];
const ground=e=>Number.isFinite(e.homeHeight)?e.homeHeight:(e.elevation||0);
const protectedActor=e=>e.boss||e.elite||e.n08||e.cerbere01||e.stepCustom||e.defenceTurret||e.form==='sentinel'||e.form==='probe';
const delta=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

export function contextualCampaignEnemy(game,e){
 if(game?.mode!=='campaign'||!e||protectedActor(e))return null;
 return e.sectorDuty??=( {p:profile(game.missionLevel),group:e.patrolRoute?'ronde':e.defense?'poste':'renfort',
  key:null,scan:0,home:{x:e.homeX??e.x,z:e.homeZ??e.z,y:ground(e)}} );
}

// A scripted entrant knows its point of entry, not where the player is
// through the next two rooms. Robots that have already actually spotted
// or heard something retain their normal memory.
export function initializeCampaignContact(game,e){
 const context=contextualCampaignEnemy(game,e);
 if(!context||context.key!==null)return context;
 context.key='initialisé';
 if(e.patrolRoute||e.defense||e.lastSeenAt>-900||e.lastHeardAt>=0)return context;
 const h=context.home;
 if(e.awareness==='search'&&Math.hypot((e.lastKnownX??h.x)-game.player.x,(e.lastKnownZ??h.z)-game.player.z)<.055){
  Object.assign(e,{lastKnownX:h.x,lastKnownZ:h.z,lastKnownHeight:h.y,awareness:'patrol',alertedUntil:0});
 }
 return context;
}
export function readCampaignContact(context,dt,visible,near,wasEngaged=false){
 if(!context)return visible;
 if(!visible){context.scan=Math.max(0,context.scan-dt*2.7);return false;}
 // Stepping directly into a robot in the game still requires a brief cue.
 const warning=context.p.react*(near<5?.45:1)*(context.group==='poste'?.92:1);
 context.scan=Math.min(1,context.scan+dt);
 return wasEngaged||context.scan>=warning;
}
export function campaignHomeOrder(context,e,time){
 if(!context||context.group!=='renfort'||e.awareness!=='patrol')return null;
 if(time<(e.alertedUntil||0))return null;
 // Rejoin the corner/door the squad was placed at; avoid wandering off
 // into safe areas once an unspotted squad has nothing to fight.
 const h=context.home;
 if(delta(h,e)>Math.min(5.2,context.p.homeRange*.34))return h;
 return null;
}

function inside(b,x,z,r){
 if(!b)return true;
 return (!(Number.isFinite(b.minX))||x>b.minX+r)&&(!(Number.isFinite(b.maxX))||x<b.maxX-r)
  &&(!(Number.isFinite(b.minZ))||z>b.minZ+r)&&(!(Number.isFinite(b.maxZ))||z<b.maxZ-r);
}
function occupy(game,x,z,y,r){
 if(!inside(game.traversal?.bounds??game.player.worldBounds,x,z,r))return false;
 if(game.traversal?.canWalk?.(x,z)===false)return false;
 const floor=game.surfaceHeight?.(x,z,game.time,y+.37);
 return Number.isFinite(floor)&&Math.abs(floor-y)<.29&&!game.obstacles?.some(o=>solidCollider(o)&&!o.walkableSurface&&!o.shotOnly&&!o.verticalOnly&&
   (o.y||0)+o.height>y+.13&&(o.y||0)<y+1.23&&footprintContains(o,x,z,r));
}
const sectors=[0,Math.PI/2,Math.PI,-Math.PI/2,Math.PI/4,-Math.PI/4,Math.PI*.75,-Math.PI*.75];
export function chooseCampaignLanding(game,e){
 if(game?.mode!=='campaign'||protectedActor(e)||e.patrolRoute||e.defense||e.campaignIngress)return null;
 const x=e.x,z=e.z,y=ground(e),r=Math.min(.91,e.radius||.55);
 if(occupy(game,x,z,y,r))return null;
 // Only a narrow correction within the exact authored landing pocket.
 // Never move closer to the avatar, take a shortcut through a wall, or
 // silently relocate a boss, patrol, spawn with authored ingress, or prop.
 const base={x,y:y+.69,z};
 const avatar=game.player;
 for(const d of [.48,.91,1.42,1.92])for(const a of sectors){
  const v={x:x+Math.sin(a)*d,y,z:z+Math.cos(a)*d};
  if(delta(v,avatar)<Math.min(8,delta({x,z},avatar))||!occupy(game,v.x,v.z,y,r))continue;
  const to={...v,y:y+.69};
  if(game.obstacles?.some(o=>segmentBox(base,to,o)!==null&&segmentBox(base,base,o)===null))continue;
  return v;
 }
 return null;
}

export function physicalIngressHint(game,e){
 if(game?.mode!=='campaign'||protectedActor(e)||e.patrolRoute||e.defense||e.campaignIngress||typeof game.blocked!=='function')return null;
 const p=game.player,y=ground(e),last={x:e.x,y,z:e.z},eye={x:p.x,y:(p.elevation||0)+1.55,z:p.z};
 if(delta(p,last)<9||game.blocked(eye,{...last,y:y+1.05}))return null;
 const angle=Math.atan2(e.x-p.x,e.z-p.z);
 // Existing opening is inferred only when the entry side is hidden, the
 // authored exit is visible, and the route is verified by the shared sampler.
 for(const d of [4.5,6.2])for(const a of [.55,-.55,1.05,-1.05,1.62,-1.62]){
  const q={x:e.x+Math.sin(angle+a)*d,y,z:e.z+Math.cos(angle+a)*d};
  if(!occupy(game,q.x,q.z,y,Math.min(e.radius||.55,.95))||delta(p,q)<11)continue;
  if(!game.blocked(eye,{...q,y:y+1})||!game.blocked(eye,{...q,y:y+2}))continue;
  if(game.blocked({x:q.x,y:y+.7,z:q.z},{...last,y:y+.7}))continue;
  return {points:[[q.x,q.z],[last.x,last.z]],inferred:true};
 }
 return null;
}

export function maintainKnownCampaignContact(game,ids,range){
 const present=new Set(ids);let count=0;
 for(const e of game.enemies){
  if(e.form==='spectre'||!present.has(e.id)||e.patrolRoute||e.arrivalPending||e.awareness==='engaged'||delta(e,game.player)>range)continue;
  const known=Math.max(e.lastSeenAt??-Infinity,e.lastHeardAt??-Infinity);
  if(known<game.time-5.5||known>game.time||![e.lastKnownX,e.lastKnownZ].every(Number.isFinite))continue;
  e.awareness='search';e.alertedUntil=Math.max(e.alertedUntil||0,known+5.5);count++;
 }
 return count;
}
