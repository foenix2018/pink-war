import {bodyScreened,opaqueCover} from './body-cover.js';
import {colliderYaw,footprintContains,solidCollider,shotIntersection,worldAxisLimits,segmentBox} from './world-collision.js';
import {REMPART} from './rempart-profile.js';
import {isReco1,RECO1} from './reco1-profile.js';
// Local cover choices use only the last heard/seen position. No knowledge of a
// concealed player's live position, teleportation, or shots through walls.
import {enemyScale,rangedMuzzle,enemySightPoint,ROBOT_HEAD_TOP,ROBOT_SENSOR_Y,ROBOT_CROUCH_DROP,MAX_COVER_CROUCH,robotTargetSpheres} from './enemy-combat.js';
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),scaleOf=e=>enemyScale(e.form,e.elite)*(e.roomScale||1);
export const coverEyeHeight=(enemy,cover)=> (enemy.elevation||0)+((isReco1(enemy.form)?RECO1.sensorY:enemy.form==='bulwark'?REMPART.sensorY:ROBOT_SENSOR_Y)-ROBOT_CROUCH_DROP*(cover?.crouchAmount??(cover?.crouch?1:0)))*scaleOf(enemy);
export function coverProgress(enemy,time){
 const t=enemy.tactics,d=distance(enemy,t.cover.hidden);
 if(!['relocate','return'].includes(t.state)){t.progressState=t.state;return true;}
 if(t.progressState!==t.state||t.progressCover!==t.cover.hidden||!Number.isFinite(t.progressAt)){t.progressState=t.state;t.progressCover=t.cover.hidden;t.progressAt=time;t.progressDistance=d;}
 if(d<t.progressDistance-.12||(enemy.stunnedUntil||0)>time){t.progressAt=time;t.progressDistance=d;}
 if(d>.65&&time-t.progressAt>3){
  t.failedCovers=(t.failedCovers||[]).filter(p=>p.until>time).slice(-7);t.failedCovers.push({...t.cover.hidden,until:time+9});
  t.cover=null;t.nextPlan=time+.25;t.state='advance';return false;
 }
 return true;
}
// A visible, approaching phase sphere is a local danger cue. Hidden spheres do
// not reveal their target. Movement still uses the game's normal collisions.
export function grenadeAvoidance(enemy,{time,hazards=[],obstacles,segmentBox}){
 if(enemy.form==='probe')return null;
 const eye={x:enemy.x,y:(enemy.elevation||0)+(enemy.aimHeight||1.25),z:enemy.z};
 const r=enemy.radius||.65;
 for(const p of hazards){
  if(Math.hypot(p.x-eye.x,p.y-eye.y,p.z-eye.z)>8||obstacles.some(b=>segmentBox(eye,p,b)!==null))continue;
  const t=Math.max(0,Math.min(.6,p.life-p.age)),danger={x:p.x+p.vx*t,z:p.z+p.vz*t};
  if(distance(enemy,danger)>(p.radius||3.5)+2)continue;
  const away=Math.atan2(enemy.x-danger.x,enemy.z-danger.z);
  for(const angle of [0,.65,-.65,1.1,-1.1]){
   const point={x:enemy.x+Math.sin(away+angle)*4.5,z:enemy.z+Math.cos(away+angle)*4.5};
   if(obstacles.some(b=>!b.walkableSurface&&segmentBox(eye,{...point,y:eye.y},{...b,hx:b.hx+r+.08,hz:b.hz+r+.08})!==null))continue;
   enemy.evadePoint=point;enemy.evadeUntil=time+.85;
   if(enemy.awareness==='patrol'){
    enemy.awareness='search';enemy.lastKnownX=p.x;enemy.lastKnownZ=p.z;enemy.lastKnownHeight=enemy.elevation||0;
   }
   enemy.alertedUntil=Math.max(enemy.alertedUntil||0,time+2);break;
  }
 }
 if(enemy.evadePoint&&time<(enemy.evadeUntil||0)&&distance(enemy,enemy.evadePoint)>.5)
  return {point:enemy.evadePoint,stopDistance:.4,canFire:false,state:'evade',speedScale:1.25,crouched:false};
 enemy.evadePoint=null;return null;
}
export function robotFullyCovered(enemy,point,cover,threat,margin=.035){
 if(!cover?.wall||!point||!threat)return false;
 const e={...enemy,...point,coverCrouch:cover.crouchAmount??0,
   yaw:Math.atan2(threat.x-point.x,threat.z-point.z)+Math.PI};
 return bodyScreened(threat,robotTargetSpheres(e),{obstacle:cover.wall,floor:enemy.elevation||0,margin});
}
export function coverStillBlocks(enemy,cover,threat,time){
 if(!cover)return false;
 if(!Number.isFinite(cover.checkAt)||time>=cover.checkAt||Math.hypot((cover.previousX??0)-threat.x,(cover.previousZ??0)-threat.z)>.44){
  cover.valid=robotFullyCovered(enemy,cover.hidden,cover,threat);
  cover.previousX=threat.x;cover.previousZ=threat.z;cover.checkAt=time+.17;
 }
 return cover.valid;
}
// `leash` (escouade) : trajet et recul maximaux, pour ne pas quitter le combat vers une caisse au bout de la cour.
export function chooseTacticalCover(enemy,threat,obstacles,allies,segmentBox,time=0,leash=null){
  const floor=enemy.elevation||0,r=enemy.radius||.65,margin=r+.28,scale=scaleOf(enemy),headTop=Math.max(...robotTargetSpheres({...enemy,coverCrouch:0}).map(p=>(p.y+p.r-floor)/scale)),minimum=(headTop-ROBOT_CROUCH_DROP*MAX_COVER_CROUCH)*scale+.022;
  const free=p=>(enemy.worldCanWalk?.(p.x,p.z,r,enemy)!==false)&&obstacles.every(b=>b.walkableSurface||(b.y||0)+b.height<floor+.12||(b.y||0)>floor+1.9||Math.abs(p.x-b.x)>b.hx+r+.08||Math.abs(p.z-b.z)>b.hz+r+.08);
  let best=null;
  const walls=obstacles.filter(w=>opaqueCover(w)&&!w.walkableSurface&&(w.y||0)<=floor+.2&&(w.y||0)+w.height>=floor+minimum&&distance(enemy,w)<=22).sort((a,b)=>distance(enemy,a)-distance(enemy,b)).slice(0,24);
  for(const wall of walls){
    const crouchAmount=Math.max(0,Math.min(MAX_COVER_CROUCH,(floor+headTop*scale+.063-((wall.y||0)+wall.height))/(ROBOT_CROUCH_DROP*scale))),crouch=crouchAmount>.01;
    const eye=p=>({x:p.x,y:coverEyeHeight(enemy,{crouchAmount}),z:p.z});
    const standing=p=>({x:p.x,y:floor+(isReco1(enemy.form)?RECO1.sensorY:enemy.form==='bulwark'?REMPART.sensorY:ROBOT_SENSOR_Y)*scale,z:p.z});
    for(const [nx,nz] of [[1,0],[-1,0],[0,1],[0,-1]]){
      if((wall.x-threat.x)*nx+(wall.z-threat.z)*nz<=0)continue;
      const tx=-nz,tz=nx,normal=nx?wall.hx:wall.hz,tangent=nx?wall.hz:wall.hx;
      for(const side of [-1,1])for(const inset of [.95*scale+.18,1.70*scale,2.4*scale]){
        if(tangent<.27*scale)continue;
        const along=Math.max(0,tangent-inset)*side;
        const hidden={x:wall.x+nx*(normal+margin)+tx*along,z:wall.z+nz*(normal+margin)+tz*along};
        const peek={x:wall.x+nx*(normal+margin)+tx*side*(tangent+margin+.3),z:wall.z+nz*(normal+margin)+tz*side*(tangent+margin+.3)};
        const travel=distance(enemy,hidden),range=distance(hidden,threat);
        if(travel>(leash?.travel??16)||range<6||range>46||leash&&range>distance(enemy,threat)+leash.drift||!free(hidden)||!free(peek))continue;
        if(enemy.tactics?.failedCovers?.some(p=>p.until>time&&distance(p,hidden)<1.1))continue;
        if(segmentBox(eye(hidden),threat,wall)===null)continue;
        if(!robotFullyCovered(enemy,hidden,{wall,crouchAmount},threat,.065))continue;
        if(obstacles.some(b=>segmentBox(standing(peek),threat,b)!==null))continue;
        const muzzle=rangedMuzzle({...enemy,x:peek.x,z:peek.z,coverCrouch:0,aimPitch:0,yaw:Math.atan2(threat.x-peek.x,threat.z-peek.z)+Math.PI});
        if(obstacles.some(b=>segmentBox(muzzle,threat,b)!==null))continue;
        if(obstacles.some(b=>!b.walkableSurface&&segmentBox(eye(hidden),eye(peek),{...b,hx:b.hx+r+.07,hz:b.hz+r+.07})!==null))continue;
        if(allies.some(a=>a!==enemy&&a.tactics?.cover&&distance(a.tactics.cover.hidden,hidden)<2.2))continue;
        const preferred=side===(enemy.id%2?1:-1)?0:.22;
        const score=travel+distance(hidden,peek)*1.4+Math.abs(range-17)*.15+preferred;
        if(!best||score<best.score)best={hidden,peek,score,wall,crouch,crouchAmount};
      }
    }
  }
  return best;
}

// Optional close-cover behavior for infantry and selected mobile robot NPCs.
// The authored heavy, flying, stationary, boss and scripted specialist behaviors are left alone.
const COVER_FIGHTERS=new Set(['trooper','synth','stalker','seer','listener']);
export function npcCoverEligible(e){
 return !!e?.ranged&&COVER_FIGHTERS.has(e.form)&&!e.boss&&!e.cerbere&&!e.defense&&!e.stationary&&!e.noTacticalCover
   &&(e.form==='trooper'||(e.id||0)%2===1);
}
const hideable=b=>opaqueCover(b)&&solidCollider(b)&&!b.walkableSurface&&!b.slope&&b.shape!=='disc'
 &&[b.x,b.z,b.hx,b.hz,b.height].every(Number.isFinite);
const distanceToBox=(e,b)=>Math.max(0,distance(e,b)-Math.hypot(b.hx,b.hz));
const gameBodyHeight=e=>(e.form==='trooper'?1.8:2.1)*scaleOf(e);
const alive=e=>e&&e.hp>0;
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
function noteFailed(t,point,time,seconds=8){
 if(point)t.failedCovers=[...(t.failedCovers||[]).filter(p=>p.until>time).slice(-5),{...point,until:time+seconds}];
}
function releaseCloseCover(t,time,{failed=false,cooldown=1.5}={}){
 if(failed)noteFailed(t,t.cover?.hidden,time);
 t.cover=null;t.state='advance';t.entry=null;t.exposedAt=null;t.progressState=null;t.nextPlan=time+cooldown;
}

// Use the same collision boxes as the game, only when a new cover plan is due.
// First rank nearby candidates cheaply, then validate a small shortlist using
// the actual game hit volumes. A blocked or occupied candidate is discarded.
export function chooseLocalCover(enemy,threat,obstacles,allies=[],segment=segmentBox,time=0,leash=null){
 const floor=enemy.elevation||0,r=enemy.radius||.65,pad=r+.11,margin=r+.24,scale=scaleOf(enemy),maxTravel=Math.min(13,leash?.travel??13);
 const radius=25,near=obstacles.filter(b=>solidCollider(b)&&[b.x,b.z,b.hx,b.hz,b.height].every(Number.isFinite)&&distanceToBox(enemy,b)<radius);
 const blocksBody=b=>!b.walkableSurface&&(b.y||0)<floor+gameBodyHeight(enemy)&&(b.y||0)+b.height>floor+.12;
 const body=near.filter(blocksBody),occupied=p=>allies.some(a=>a!==enemy&&alive(a)&&Math.abs((a.elevation||0)-floor)<.85&&
 (distance(a,p)<r+(a.radius||.5)+.22||a.tactics?.cover&&(distance(a.tactics.cover.hidden,p)<1.9||distance(a.tactics.cover.peek,p)<1.15)));
 const [minX,maxX]=worldAxisLimits(enemy.worldBounds,'x',r),[minZ,maxZ]=worldAxisLimits(enemy.worldBounds,'z',r);
 const free=p=>p.x>=minX&&p.x<=maxX&&p.z>=minZ&&p.z<=maxZ&&!occupied(p)&&enemy.worldCanWalk?.(p.x,p.z,r,enemy)!==false
  &&!body.some(b=>footprintContains(b,p.x,p.z,pad));
 const pointY=floor+.66*scale, path=(a,b)=>{
  const length=distance(a,b),steps=Math.ceil(length/.75);
  const from={...a,y:pointY},to={...b,y:pointY};
  if(body.some(o=>segment(from,to,{...o,hx:o.hx+pad,hz:o.hz+pad})!==null))return false;
  for(let i=1;i<=steps;i++){
   const k=i/steps,x=a.x+(b.x-a.x)*k,z=a.z+(b.z-a.z)*k;
   if(enemy.worldCanWalk?.(x,z,r,enemy)===false)return false;
  }
  return true;
 };
 const robot=robotTargetSpheres({...enemy,coverCrouch:0}),headTop=Math.max(...robot.map(v=>v.y+v.r-floor));
 const maxCrouch=enemy.form==='trooper'?1:MAX_COVER_CROUCH;
 const candidates=[];
 const walls=near.filter(w=>hideable(w)&&(w.y||0)<=floor+.21&&(w.y||0)+w.height>=floor+headTop-ROBOT_CROUCH_DROP*maxCrouch*scale+.035)
  .sort((a,b)=>distanceToBox(enemy,a)-distanceToBox(enemy,b)).slice(0,12);
 const originalRange=distance(enemy,threat);
 for(const wall of walls){
  const angle=colliderYaw(wall),c=Math.cos(angle),s=Math.sin(angle);
  const amount=clamp((floor+headTop+.06-(wall.y||0)-wall.height)/(ROBOT_CROUCH_DROP*scale),0,maxCrouch);
  // High walls hide the whole model. Use a modest lowered stance there, or
  // a deeper crouch at an authored short barrier.
  const crouchAmount=Math.max(amount,enemy.form==='trooper'?.7:.35);
  for(const [nx,nz,normal,tangent] of [[c,-s,wall.hx,wall.hz],[-c,s,wall.hx,wall.hz],[s,c,wall.hz,wall.hx],[-s,-c,wall.hz,wall.hx]]){
   if((wall.x-threat.x)*nx+(wall.z-threat.z)*nz<.25||tangent<.45*scale)continue;
   const tx=-nz,tz=nx;
   for(const side of [-1,1]){
    const edge=tangent+margin+.46;
    const inset=Math.min(tangent,Math.max((enemy.form==='trooper'?1.04:.84)*scale,r+.24));
    const along=(tangent-inset)*side;
    const hidden={x:wall.x+nx*(normal+margin)+tx*along,z:wall.z+nz*(normal+margin)+tz*along};
    const peek={x:wall.x+nx*(normal+margin)+tx*side*edge,z:wall.z+nz*(normal+margin)+tz*side*edge};
    const travel=distance(enemy,hidden),range=distance(hidden,threat);
    if(travel>maxTravel||range<5||range>36||leash&&range>originalRange+leash.drift||distance(hidden,peek)>4.4)continue;
    if([...(enemy.tactics?.failedCovers||[]),...(enemy.tactics?.usedCovers||[])].some(p=>p.until>time&&distance(p,hidden)<1.5))continue;
    const preference=side===((enemy.id||0)%2?1:-1)?0:.3;
    candidates.push({wall,hidden,peek,crouchAmount,crouch:true,score:travel+distance(hidden,peek)*.6+Math.abs(range-15)*.1+preference});
   }
  }
 }
 candidates.sort((a,b)=>a.score-b.score);
 const blocked=(a,b)=>obstacles.some(o=>opaqueCover(o)&&shotIntersection(a,b,o)!==null);
 for(const p of candidates.slice(0,16)){
  if(!free(p.hidden)||!free(p.peek)||!path(p.hidden,p.peek))continue;
  const direct=path(enemy,p.hidden),entry=direct?null:path(enemy,p.peek)&&distance(enemy,p.peek)+distance(p.peek,p.hidden)<=maxTravel+1?p.peek:null;
  if(!direct&&!entry)continue;
  if(!robotFullyCovered(enemy,p.hidden,p,threat,.065))continue;
  const pose={...enemy,...p.peek,coverCrouch:0,yaw:Math.atan2(threat.x-p.peek.x,threat.z-p.peek.z)+Math.PI,aimPitch:0};
  const muzzle=rangedMuzzle(pose);
  // NPC motion stops a fraction short of its waypoint; check that exact game
  // sight line and the existing muzzle there as well as at the nominal peek.
  const d=distance(p.hidden,p.peek)||1,short={...pose,x:pose.x+(p.hidden.x-p.peek.x)*.24/d,z:pose.z+(p.hidden.z-p.peek.z)*.24/d};
  if(blocked(enemySightPoint(pose),threat)||blocked(muzzle,threat)||blocked(enemySightPoint(short),threat)||blocked(rangedMuzzle(short),threat))continue;
  return {...p,entry};
 }
 return null;
}

function closerValid(t,e,ctx){
 const c=t.cover,now=ctx.time;
 if(!c)return false;
 if(now<(c.recheckAt??0))return c.valid!==false;
 c.recheckAt=now+.34+(e.id||0)%4*.04;
 c.valid=ctx.obstacles.includes(c.wall)&&hideable(c.wall)&&robotFullyCovered(e,c.hidden,c,ctx.threat);
 return c.valid;
}
function closeProgress(t,e,target,now){
 const d=distance(e,target);
 if(t.progressState!==t.state||t.progressPoint!==target||!Number.isFinite(t.progressAt)){
  t.progressState=t.state;t.progressPoint=target;t.progressDistance=d;t.progressAt=now;
 }
 if(d<t.progressDistance-.16||(e.stunnedUntil||0)>now){t.progressDistance=d;t.progressAt=now;}
 return d<.65||now-t.progressAt<=2.4;
}

export function mobileCoverOrder(enemy,ctx){
 const {time,threat,seen,obstacles=[],allies=[],segmentBox,leash=null}=ctx;
 if(!npcCoverEligible(enemy)||enemy.grenadeThrow)return null;
 const t=enemy.tactics||={state:'advance',cover:null,nextPlan:time+.45+(enemy.id||0)%5*.16,until:0,shots:0,cycles:0};
 const recent=Math.max(enemy.lastSeenAt??-Infinity,enemy.lastHeardAt??-Infinity);
 const under=(enemy.suppressedUntil||0)>time;
 if(enemy.awareness==='patrol'||!Number.isFinite(threat?.x)||!Number.isFinite(threat?.z)||!Number.isFinite(threat?.y)
 ||Math.abs((enemy.elevation||0)-(threat.floor??threat.y-1.25))>.8||distance(enemy,threat)<4.5||!seen&&time-recent>8){
  if(t.cover)releaseCloseCover(t,time);return null;
 }
 if(t.cover&&!closerValid(t,enemy,ctx)){releaseCloseCover(t,time,{failed:true,cooldown:.85});return null;}
 if(!t.cover){
  // Let an ordinary NPC make an opening action before it starts a cover loop.
  if(seen)t.contactSince??=time;else t.contactSince=null;
  if(!under&&(!seen||time-(t.contactSince??time)<.9+(enemy.id||0)%3*.2))return null;
  if(time<(t.nextPlan??0))return null;
  t.nextPlan=time+2.6+(enemy.id||0)%5*.19;
  t.cover=chooseLocalCover(enemy,threat,obstacles,allies,segmentBox,time,leash);
  if(!t.cover)return null;
  t.state='relocate';t.entry=t.cover.entry;t.until=time+5+distance(enemy,t.cover.hidden)/Math.max(1,enemy.speed||2.2);t.cycles=0;t.shots=0;t.progressState=null;
 }
 const c=t.cover;
 if(t.state==='relocate'||t.state==='return'){
  if(t.entry&&distance(enemy,t.entry)<.46){t.entry=null;t.progressState=null;}
  const point=t.entry||c.hidden;
  if(!closeProgress(t,enemy,point,time)||time>t.until){releaseCloseCover(t,time,{failed:true});return null;}
  if(!t.entry&&distance(enemy,c.hidden)<.29&&robotFullyCovered(enemy,enemy,c,threat)){
   t.state='cover';t.until=time+1.05+(enemy.id||0)%4*.25;t.holdLimit=time+3.1;t.progressState=null;
  }
 }else if(t.state==='cover'){
  if(time>=t.holdLimit||time>=t.until&&!under){
   t.state='peek';t.exposedAt=null;t.shots=0;t.until=time+Math.min(4.5,2+distance(c.hidden,c.peek)/Math.max(1,enemy.speed||2));t.progressState=null;
  }
 }else if(t.state==='peek'){
  const arrived=distance(enemy,c.peek)<.64;
  if(arrived)t.exposedAt??=time;
  const done=under&&time-(t.exposedAt??time)>.25||time>=t.until||t.shots>=(enemy.form==='trooper'?3:2)||
    t.exposedAt!==null&&time-t.exposedAt>=2.2;
  if(done||!closeProgress(t,enemy,c.peek,time)){
   t.cycles=(t.cycles||0)+1;
   if(t.cycles>=3){t.usedCovers=[...(t.usedCovers||[]).filter(p=>p.until>time).slice(-3),{...c.hidden,until:time+5}];releaseCloseCover(t,time,{cooldown:2.1});return null;}
   t.state='return';t.until=time+4.4;t.entry=null;t.progressState=null;
  }
 }else{releaseCloseCover(t,time);return null;}
 const point=t.state==='peek'?c.peek:t.entry||c.hidden;
 const exposed=t.state==='peek'&&distance(enemy,point)<.64;
 const crouchAmount=t.state==='peek'?0:t.state==='cover'?c.crouchAmount:Math.min(c.crouchAmount,.4);
 return {point,stopDistance:t.state==='peek'?.22:t.entry?.20:.13,canFire:!!seen&&exposed,state:t.state,
  crouched:crouchAmount>.1,crouchAmount,speedScale:under?1.12:1};
}

export function tacticalOrder(enemy,{time,threat,seen,obstacles,allies,segmentBox,leash=null,fireOnMove=false}){
  if(enemy.form!=='synth')return null;
  const t=enemy.tactics||=( {state:'advance',cover:null,nextPlan:0,until:0,shots:0} );
  if(enemy.awareness==='patrol'||!Number.isFinite(threat?.x)||Math.abs((enemy.elevation||0)-(threat.floor??threat.y-1.25))>.7){t.cover=null;t.state='advance';return null;}
  const underFire=(enemy.suppressedUntil||0)>time;
  const changed=t.cover&&!coverStillBlocks(enemy,t.cover,threat,time);
  if(changed){t.cover=null;t.nextPlan=time+.3;}
  if(!t.cover&&time>=t.nextPlan){t.nextPlan=time+1.4;t.cover=chooseTacticalCover(enemy,threat,obstacles,allies,segmentBox,time,leash);if(t.cover){t.state='relocate';t.until=time+9;}}
  if(!t.cover)return null;
  if(!coverProgress(enemy,time))return null;
  if(t.state==='relocate'){
    if(distance(enemy,t.cover.hidden)<.12&&robotFullyCovered(enemy,enemy,t.cover,threat)){t.state='cover';t.until=time+1.15+(enemy.id%4)*.23;}
    else if(time>t.until){t.cover=null;t.nextPlan=time+2;return null;}
  }else if(t.state==='cover'&&time>=t.until&&!underFire){t.state='peek';t.until=time+3.2;t.shots=0;}
  else if(t.state==='peek'&&(underFire||time>=t.until||t.shots>=2)){t.state='return';t.until=time+4;}
  else if(t.state==='return'){
    if(distance(enemy,t.cover.hidden)<.12&&robotFullyCovered(enemy,enemy,t.cover,threat)){t.state='cover';t.until=time+1.25+(enemy.id%3)*.3;}
    else if(time>t.until){t.cover=null;t.nextPlan=time+1;return null;}
  }
  const point=t.state==='peek'?t.cover.peek:t.cover.hidden;
  return {point,stopDistance:t.state==='peek'?.24:.078,canFire:seen&&(t.state==='peek'&&distance(enemy,point)<.65||fireOnMove&&t.state==='relocate'),state:t.state,
    crouched:!!t.cover.crouch&&t.state!=='peek',crouchAmount:t.state==='peek'?0:t.cover.crouchAmount,speedScale:underFire?1.15:1};
}
