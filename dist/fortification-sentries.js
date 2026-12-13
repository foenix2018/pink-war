// Pink Wars: optional authored sentry encounters outside the wave roster.
import {segmentBox} from './world-collision.js';
import {dropNanoSalvage,placeNanoPlan} from './nano-forge.js';
const atEye=p=>({x:p.x,y:(p.elevation||0)+(p.crouched?.62:1.26),z:p.z});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);

export function createSentryEncounter(sites,{salvage=dropNanoSalvage,valid=()=>true}={}){
 const units=sites.map(site=>({site,hp:3,readyAt:0,mark:null,aim:null,hitAt:-99,online:false}));
 let game,previousTarget,previousImpact,viewStage=null;
 const origin=u=>({x:u.site.x,y:u.site.y+.86*u.site.scale,z:u.site.z});
 function target(start,end,near,bullet){
  const other=previousTarget?.call(game,start,end,near,bullet)??null;
  if(bullet?.hostile||bullet?.companion)return other;
  let h=other,closest=other?.t??near;
  for(const u of units){
   if(!u.online||!u.hp||u.site.ally)continue;
   const {x,y,z,scale:s}=u.site;
   const t=segmentBox(start,end,{x,y:y+.47*s,z,hx:.64*s,hz:.50*s,height:.82*s});
   if(t!==null&&t<closest){h={t,sentry:u};closest=t;}
  }
  return h;
 }
 function impact(hit,details){
  const u=hit.sentry;
  if(!u||!units.includes(u))return previousImpact?.call(game,hit,details);
  if(!u.hp)return false;
  u.hp--;u.hitAt=game.time;
  const {x,y,z}=origin(u);
  game.event('hit',{x,y,z,playerSource:true,defense:true});
  if(!u.hp){
   u.mark=null;u.aim=null;
   const s=u.site, r=s.salvage??[s.x,s.z],f=game.surfaceHeight?.(r[0],r[1],game.time,s.y)??12;
   const p=Number.isFinite(f)&&game.obstacles?placeNanoPlan(game,{x:r[0],y:f,z:r[1]}):null;
   salvage(game,{x:p?.x??r[0],z:p?.z??r[1],elevation:p?.y??(Number.isFinite(f)?f:12),form:'sentinel',tier:3});
   game.event('turret-destroyed',{id:s.id,x,y,z});
  }
  return true;
 }
 function bind(g){
  game=g;previousTarget=g.campaignPropTarget;previousImpact=g.onCampaignPropImpact;
  g.campaignPropTarget=target;g.onCampaignPropImpact=impact;
 }
 function reset(){
  viewStage=null;for(const u of units)Object.assign(u,{hp:3,readyAt:0,mark:null,aim:null,hitAt:-99,online:false});
 }
 function tick(g,stage,enemies=[]){
  if(g!==game)throw new Error('Sentry encounter must be bound to the mission.');
  if(stage!==viewStage){viewStage=stage;for(const u of units){u.mark=null;u.aim=null;u.readyAt=Math.max(u.readyAt,g.time+.65);}}
  const p=g.player;let hostileClaimed=false;
  for(const u of units){
   const s=u.site,base=origin(u),toPlayer=atEye(p),near=dist(base,toPlayer);
   u.online=g.state==='playing'&&valid(s)&&!!u.hp&&s.stages.includes(stage)&&near<s.range+8;
   if(!u.online){u.mark=null;u.aim=null;continue;}
   let aim=null, best=s.range;
   if(s.ally){
    for(const e of enemies){
     if(e.arrivalPending||e.hp<=0)continue;
     const t={x:e.x,y:(e.elevation||0)+(e.aimHeight||1),z:e.z};
     const d=dist(base,t);
     if(d<best&&!g.blocked(base,t)){aim=t;best=d;}
    }
   }else if(!hostileClaimed&&near<best&&!g.blocked(base,toPlayer)){
    aim=toPlayer;hostileClaimed=true;
   }
   if(!aim){u.mark=null;u.aim=null;continue;}
   if(u.mark===null&&g.time>=u.readyAt){
    u.mark=g.time+(s.ally?.60:1.12);u.aim=aim;
    if(!s.ally)g.event('turret-lock',{id:s.id,...base});
   }
   if(!u.aim||g.time<u.mark)continue;
   const a=u.aim;u.mark=null;u.aim=null;u.readyAt=g.time+(s.ally?4.3:3.75);
   if(g.blocked(base,a))continue;
   const dx=a.x-base.x,dy=a.y-base.y,dz=a.z-base.z,l=Math.hypot(dx,dy,dz);if(l<.2)continue;
   const bulletId=g.nextId++;
   g.bullets.push({id:bulletId,...base,vx:dx/l*27,vy:dy/l*27,vz:dz/l*27,life:2.1,damage:s.ally?19:8,
    hostile:!s.ally,companion:!!s.ally,weapon:'bastion-pulse',discharge:'bastion',form:'turret',power:1});
   g.event('turret-shot',{id:s.id,...base,bulletId,hostile:!s.ally,form:'turret',weapon:'bastion-pulse',discharge:'bastion'});
  }
 }
 return {units,bind,reset,tick,origin,snapshot:()=>units.map(u=>({id:u.site.id,hp:u.hp,online:u.online,charging:u.mark!==null,ally:!!u.site.ally}))};
}
