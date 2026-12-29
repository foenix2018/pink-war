import {segmentBox} from './world-collision.js';

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const CASES=Object.freeze({
 'controle-badges':{x0:9.83,x1:14.17,z0:62.17,z1:64.46},
 'vigie-1':{x0:96.43,x1:97.18,z0:52.77,z1:56.63},
 'vigie-2':{x0:96.47,x1:97.22,z0:86.04,z1:89.90}
});
const rad=.23;
const offsets=[0,.44,-.44,.86,-.86,1.34,-1.34,Math.PI,Math.PI/2,-Math.PI/2];
const H=[1.68,1.81,1.75];
export const GUARD_PARTS_LABEL='RÉCUPÉRER LA PIÈCE ÉLECTRONIQUE';
// Match the guarded stance to its damage volumes, while feet remain at the
// floor and the unarmed neutralisation rules stay unchanged.
export function guardHitParts(p){
 const h=H[p.index]??1.74,blend=clamp(Number(p.crouchBlend)||0,0,1);
 const squeeze=1-.46*blend/h;
 const pieces=[
  ['haut',0,h*.786,0,.133,.123,h*.184],
  ['torse',0,h*.427,.027,.257,.206,h*.386],
  ['jambes',0,.055,0,.202,.191,h*.405]
 ];
 return pieces.map(([zone,x,y,z,hx,hz,height])=>[zone,x,y*squeeze,z,hx,hz,height*squeeze]);
}
export function guardCoverVolumes(p,point,amount=1){
 const c=Math.cos(p.yaw),s=Math.sin(p.yaw);
 return guardHitParts({...p,crouchBlend:amount}).map(([zone,x,y,z,hx,hz,height])=>{
  const samples=[];
  const w=hx+(zone==='torse'?.065:.025),q=hz+.052;
  for(const yy of [Math.max(0,y-.015),y+height*.48,y+height+.045])for(const u of [-1,0,1])
   for(const v of [-1,1]){
    const a=x+u*w,b=z+v*q;
    samples.push({x:point.x+a*c+b*s,y:p.y+yy,z:point.z-a*s+b*c});
   }
  return {samples};
 });
}
export function guardShot(p,start,end,nearest=1.01){
 const c=Math.cos(p.yaw),s=Math.sin(p.yaw);
 const local=v=>{const x=v.x-p.x,z=v.z-p.z;return {x:x*c-z*s,y:v.y-p.y,z:x*s+z*c};};
 const a=local(start),b=local(end);
 const pieces=guardHitParts(p);
 let hit=null;
 for(const [zone,x,y,z,hx,hz,height] of pieces){
  const t=segmentBox(a,b,{x,y,z,hx,hz,height});
  if(t!==null&&t<nearest){nearest=t;hit={id:'human-janus:'+p.id,guardId:p.id,targetName:p.callsign??p.displayName??p.name??null,zone,t};}
 }
 return hit;
}
function fit(p,x,z,dx,dz,span){
 const c=p.fallBounds??CASES[p.id];if(!c)return false;
 return [0,.28,.62,1].every(k=>{
  const a=x+dx*span*k,b=z+dz*span*k;
  return (!p.fallWalkable||p.fallWalkable(a,b,rad))&&a>=c.x0+rad&&a<=c.x1-rad&&b>=c.z0+rad&&b<=c.z1-rad;
 });
}
export function guardFall(p,hit,bullet,random=Math.random){
 const m=Math.hypot(bullet.vx||0,bullet.vz||0);
 const approach=m>.02?Math.atan2(bullet.vx,bullet.vz):p.yaw+Math.PI;
 const r1=clamp(Number(random())||0,0,.999),r2=clamp(Number(random())||0,0,.999);
 const yaw=approach+(r1-.5)*.84,span=(H[p.index]??1.74)*.94;
 const lower=hit.zone==='jambes',heavy=(bullet.power||0)>.74||!!bullet.grenade;
 const kind=lower?'genoux':heavy?(r2>.48?'bascule':'flanc'):(r2>.57?'flanc':'bascule');
 const dirs=p.id.startsWith('vigie')?[0,Math.PI].sort((a,b)=>Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw))**2-Math.atan2(Math.sin(b-yaw),Math.cos(b-yaw))**2):offsets.map(o=>yaw+o);
 for(const angle of dirs){
  const dx=Math.sin(angle),dz=Math.cos(angle);
  for(const a of [0,.15,.27,-.16,-.32,-.47,.40]){
   const x=p.x+dx*a,z=p.z+dz*a;
   if(fit(p,x,z,dx,dz,span))return {x,z,dx,dz,kind,span,twist:kind==='flanc'?(r1>.5?.80:-.80):kind==='genoux'?(r1-.5)*.51:(r1-.5)*.22,duration:lower?.99+r2*.20:heavy?.60+r2*.21:.77+r2*.20};
  }
 }
 // Safe fallback for a future cramped station: remain slumped instead of
 // clipping through a wall or dropping to a lower floor.
 return {x:p.x,z:p.z,dx:Math.sin(yaw),dz:Math.cos(yaw),kind:'accroupi',duration:.60,span:0};
}

const KEY='pink-wars-electronics-v1-';
export function createGuardParts(hero,storage,available=[]){
 try{storage=storage??globalThis.localStorage;}catch{}
 const ids=new Set([...Object.keys(CASES),...available]);
 const key=KEY+(hero==='lylu'?'lylu':'ghju');
 let receipts={};
 function refresh(){
  try{const map=JSON.parse(storage?.getItem(key)||'{}');
   Object.assign(receipts,Object.fromEntries(Object.entries(map??{}).filter(([id,value])=>(ids.has(id)||/^m(?:0[1-9]|1[0-9]|20)-[a-z0-9-]{1,48}$/.test(id))&&value===true)));
  }catch{}
 }
 refresh();
 return {
  total:()=>{refresh();return Object.keys(receipts).length;},
  has:id=>{refresh();return receipts[id]===true;},
  collect(id){
   refresh();
   if(!ids.has(id)||receipts[id])return false;
   receipts[id]=true;try{storage?.setItem(key,JSON.stringify(receipts));}catch{}
   return true;
  }
 };
}

// Human electronics are banked once when the neutralization starts, even if the actor is off-screen.
export function autoCollectGuardParts(actors,parts){
 let count=0;
 for(const a of actors){
  if(!a.fall||a.loot)continue;
  if(parts.collect(a.p.id))count++;
  if(parts.has(a.p.id)){a.loot=true;a.module.visible=false;}
 }
 return count;
}
