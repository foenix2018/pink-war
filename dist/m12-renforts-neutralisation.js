import {createGuardParts,guardFall} from './m08-guard-neutralization.js?v=viseur214';
import {guardPlacementOpen} from './campaign-human-guards.js';
export function createM12AirNeutralization(game,{hero='ghju',storage}={}){
 const byId=new Map();
 function arm(e){
  e.resolveBossDamage=({target,amount,at,source,zone})=>{
   if(target.m12Neutralized)return 0;
   if(amount>=target.hp){
    target.m12Neutralized={at:{...at},source,zone};target.stunnedUntil=Infinity;target.shotIntent=null;
    return Math.max(0,target.hp-.001); // Neutralise, sans kill, score ou récup robot.
   }
   return amount;
  };
 }
 function sweep(){
  if(!game.enemies.some(e=>e.m12Airborne&&e.m12Neutralized))return;
  game.enemies=game.enemies.filter(e=>{
   if(!e.m12Airborne||!e.m12Neutralized)return true;
   const {source,zone}=e.m12Neutralized,id='m12-air-'+e.m12TransportId+'-'+e.m12LandingSeat;
   const p={id,y:e.elevation,x:e.x,z:e.z,yaw:e.yaw||0,
    fallBounds:{x0:e.x-2.4,x1:e.x+2.4,z0:e.z-2.4,z1:e.z+2.4},
    fallWalkable:(x,z,r)=>guardPlacementOpen(game,{x,y:e.elevation,z},r)};
   const impulse={vx:e.x-(source?.x??game.player.x),vz:e.z-(source?.z??game.player.z),power:.68};
   const f=guardFall(p,{zone:zone==='limb'?'jambes':zone==='head'?'haut':'torse'},impulse,game.random?.bind(game)??Math.random);
   const v=f.kind==='genoux'?2:f.kind==='flanc'?1:0;
   const r={id,x:f.x,z:f.z,y:e.elevation,at:game.time,mode:f.kind,variant:v,
    yaw:Math.atan2(-f.dx,-f.dz),collected:createGuardParts(hero,storage,[id]).has(id)};
   const ledger=createGuardParts(hero,storage,[id]);
   if(ledger.collect(id))game.event?.('electronics-auto',{id});
   r.collected=ledger.has(id);
   byId.set(e.id,r);return false;
  });
 }
 function nearby(){
  const p=game.player;
  for(const entry of byId.values()){
   if(entry.collected||game.time-entry.at<.55||Math.abs(entry.y-(p.elevation||0))>.9||Math.hypot(entry.x-p.x,entry.z-p.z)>1.65)continue;
   if(game.blockedByShot?.({x:p.x,y:p.elevation+.8,z:p.z},{x:entry.x,y:entry.y+.35,z:entry.z}))continue;
   return entry;
  }
  return null;
 }
 function collect(){
  const r=nearby();if(!r)return false;
  const saved=createGuardParts(hero,storage,[r.id]);
  if(!saved.collect(r.id)){r.collected=saved.has(r.id);return false;}
  r.collected=true;return true;
 }
 return {arm,sweep,record:id=>byId.get(id)??null,nearby,collect,reset:()=>byId.clear(),
  stats:()=>({neutralized:byId.size,electronics:[...byId.values()].filter(r=>r.collected).length})};
}
