import {attachJanusGuards} from './m08-augmented-guards-nano.js?v=nano-v2-1';
import {createGuardSquad,GUARD_SOLDIER} from './campaign-guard-mind.js';
import {createGuardParts} from './m08-guard-neutralization.js?v=viseur214';
import {towerGround} from './m02bis-tower.js';
import {solidCollider,footprintContains} from './world-collision.js';

const anchor=(x,z)=>Object.freeze({x,z});
const station=(id,label,x,z,yaw,phase,stages,bounds,route,kind='impulsion')=>Object.freeze({
 id:'m02-'+id,label,x,z,y:0,yaw,phase,stages,bounds,route:route.map(([x,z])=>anchor(x,z)),
 kind,role:'vigie',duty:'veille',weapon:kind==='impulsion'?'VIGIE-8':'NOD-2',wideFall:true,
 fallBounds:{x0:-40,x1:41,z0:-96,z1:-69},
 fallWalkable:(x,z,r)=>towerGround(x,z,r,true,stages[0]>=18,stages[0]>=19)
});
// N02 starts in a civilian enclave. Human defenders are restricted to the
// three places they are there to operate: access control, data and freight.
export const M02_ORDRE_STATIONS=Object.freeze([
 station('controle','Tour de transit',-7.22,-88.15,.42,1.9,[15,16,17],[-12.6,-4.0,-91.25,-83.12],
  [[-6.28,-88.53],[-5.58,-89.45],[-7.22,-88.15]]),
 station('coffre','Coffre de données',-24.65,-87.56,1.42,3.8,[18],[-29.04,-18.9,-91.60,-83.0],
  [[-23.48,-88.04],[-23.05,-89.89],[-24.65,-87.56]]),
 station('quai','Quai du convoi',35.00,-88.64,-1.30,6.6,[19,20],[30.40,40.5,-93.40,-86.40],
  [[36.28,-89.41],[37.16,-90.62],[35.00,-88.64]]),
 station('tour-est','Aile est de la tour',8.5,-89.2,-.785,2.7,[15,16,17],[5.5,11.5,-92.2,-86.2],
  [[9.8,-89.2],[9.8,-88.2],[8.5,-89.2]],'poste'),
 station('quai-acces','Accès de fret du quai',26,-90,-.785,5.4,[19,20],[23,29,-93,-87],
  [[27.3,-90],[27.3,-89],[26,-90]])
]);
export function m02GuardReach(post,p,stage){
 if(stage<post.stages[0]||stage>=21)return false;
 if(post.id==='m02-controle'||post.id==='m02-tour-est')return p.x>-13.5&&p.x<13.5&&p.z< -80.3;
 if(post.id==='m02-coffre')return p.x< -13.49&&p.z< -81.8;
 return p.x>13.49&&p.z< -82.15;
}
export function m02GuardWalkable(plan,v,ctx){
 const [x0,x1,z0,z1]=plan.bounds,body=.27,o=ctx.player;
 if(v.x<x0||v.x>x1||v.z<z0||v.z>z1||!plan.post.fallWalkable(v.x,v.z,body))return false;
 if(o&&Math.abs((o.elevation||0)-v.y)<.8&&Math.hypot(o.x-v.x,o.z-v.z)<.62)return false;
 return !ctx.obstacles.some(b=>solidCollider(b)&&(b.y||0)+b.height>v.y+.16&&(b.y||0)<v.y+1.40&&footprintContains(b,v.x,v.z,body));
}
export function createM02OrdreGuards(T,scene,{low,hero,storage}){
 const parts=createGuardParts(hero,storage,M02_ORDRE_STATIONS.map(p=>p.id));
 // La tour s'ouvre par étapes : le sol permis à l'escouade est celui de l'étape en cours.
 let floor=()=>true,live=null;
 const squad=createGuardSquad(null,{profile:GUARD_SOLDIER.introduction,seed:2,open:v=>floor(v.x,v.z,.27)&&!live?.obstacles.some(b=>solidCollider(b)&&(b.y||0)+b.height>v.y+.16&&(b.y||0)<v.y+1.40&&footprintContains(b,v.x,v.z,.27))});
 const policy={
  range:squad.profile.sight+6,
  defender:(plan,post)=>squad.soldier(plan,post,M02_ORDRE_STATIONS.findIndex(p=>p.id===post.id)),
  sight:(p,player,ctx,soldier)=>squad.sight(p,player,ctx.wall,soldier.alerted()),
  plan:post=>({post,objective:post.id,label:post.label,kind:post.kind,bounds:post.bounds,route:post.route,initialDelay:2.6+post.phase*.25,wait:2.4}),
  active:(p,ctx)=>m02GuardReach(p,ctx.player,ctx.stage),
  visible:(p,v)=>(v?.stage??0)>=p.stages[0]&&(v?.stage??0)<21,
  walkable:m02GuardWalkable
 };
 const layer=attachJanusGuards(T,scene,[],{low,stations:M02_ORDRE_STATIONS,policy});
 let threatUntil=-Infinity;
 const campaignHit=(g,stage,from,to,max,b)=>
  b.hostile||b.partner||b.companion?null:layer.hitbox(from,to,max,p=>m02GuardReach(p,g.player,stage));
 return {
  ready:layer.ready,stats:layer.stats,reset(stage){threatUntil=-Infinity;layer.reset(p=>p.stages.includes(stage));},
  tick(g,stage,dt,t){
   if(!g||g.state!=='playing'||stage<15||stage>=21){if(g?.squadGround)g.squadGround=null;return;}
   if(live!==g){live=g;squad.bind(g);}
   floor=(x,z,r)=>towerGround(x,z,r,true,stage>=18,stage>=19);g.squadGround=floor;
   const occluded=(a,b)=>g.blockedByShot(a,b);
   layer.setView({stage,player:g.player,wall:occluded});
   layer.stepDefense(dt,t,{active:true,stage,player:g.player,wall:occluded,obstacles:g.obstacles,
    playerThreatened:t<threatUntil,fire:(a,b,ai)=>squad.shoot(a,b,{...ai,form:'ordre-transit'})});
  },
  update(t,eye,stage,g){
   layer.setView({stage,player:g?.player,wall:g?(a,b)=>g.blockedByShot(a,b):null});
   layer.update(t,eye);
  },
  playerShot(t){threatUntil=t+1.2;},
  bind(g,stage,time,notice){
   (g.meleeLayers??=new Set()).add(()=>layer.bodies().filter(b=>{const p=M02_ORDRE_STATIONS.find(p=>p.id===b.guardId);return p&&m02GuardReach(p,g.player,stage());}));
   g.campaignPropTarget=(a,b,max,bullet)=>campaignHit(g,stage(),a,b,max,bullet);
   g.onCampaignPropImpact=(target,{at,bullet}={})=>{
    const fell=bullet&&layer.impact(target,{...bullet,damage:g.projectileDamageOf?.(bullet,at)??bullet.damage},time(),g.random);
    if(fell?.wounded)g.event('hit',{...at,zone:target.zone==='haut'?'head':target.zone==='jambes'?'legs':'torso',playerSource:true});
    else if(fell){
     g.event('hit',{...at,playerSource:true,neutralized:true});
     notice('Garde neutralisé');
    }
   };
  },
  collectNeutralized:()=>layer.collectNeutralized(parts),
  near(g,player){return g&&layer.near(player,(a,b)=>g.blockedByShot(a,b),parts);},
  collect:id=>layer.collect(id,parts)
 };
}
